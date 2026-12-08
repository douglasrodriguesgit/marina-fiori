# 11 · Remarcação de horário

Este arquivo mostra como uma funcionalidade nova foi encaixada no que já existia: uma rota na API, regras compartilhadas com o agendamento e uma página no site. É um bom exemplo para estudar porque reaproveita quase tudo dos arquivos anteriores.

## Visão geral

```
/remarcar?codigo=K7M2XQ9P
   │
   ├─ GET  /api/appointments/:code               → mostra a reserva atual + canChange
   ├─ GET  /api/availability                     → mesma agenda do /agendar
   └─ POST /api/appointments/:code/reschedule    → { phone, date, time }
                                                    ↓
                                     transação: trava a linha, confere telefone,
                                     confere 24h, confere grade, UPDATE da data/hora
```

Arquivos mexidos:

| Onde | Arquivo | O que mudou |
|------|---------|-------------|
| API | `server/src/lib/validate.js` | `parseReschedule` (valida telefone, data e hora) |
| API | `server/src/services/appointments.js` | Regras extraídas e compartilhadas + `rescheduleByCode` |
| API | `server/src/routes/public.js` | Rota `POST /appointments/:code/reschedule`; a consulta por código passou a devolver `canChange` |
| API | `server/test/reschedule.test.js` | 4 testes novos |
| Site | `src/pages/ReschedulePage.jsx` + `.module.css` | A página |
| Site | `src/lib/api.js` | `getAppointment` e `rescheduleAppointment` |
| Site | `src/lib/booking.js` | `formatDateLong`, `weekdayLong`, `cleanCode` |
| Site | `src/App.jsx` | Rota `remarcar` |
| Site | `BookingPage.jsx`, `Footer.jsx` | Links para a remarcação |

## 1. Refatoração antes de adicionar: regras compartilhadas

Antes, `createAppointment` tinha as checagens de horário escritas dentro dela. A remarcação precisa **exatamente das mesmas** checagens. Em vez de copiar, elas viraram funções próprias em `appointments.js`:

```js
/** Data dentro da janela de agendamento e horário com a antecedência mínima. Sem I/O. */
function assertBookableTime(date, time, { now, rules }) { … }

/** O horário existe na grade semanal ativa e o dia não está bloqueado. */
async function assertSlotOpen(conn, date, time) { … }

/** ER_DUP_ENTRY em uq_appointments_slot: outra pessoa ficou com o horário primeiro. */
const isSlotTaken = (err) => err.code === "ER_DUP_ENTRY" && String(err.message).includes("uq_appointments_slot");
```

O mesmo aconteceu com a regra das 24h, que antes só o cancelamento usava:

```js
/**
 * Por que a cliente não pode mais alterar (cancelar ou remarcar) este agendamento pelo site?
 * Devolve o erro, ou null se pode. Função pura: recebe a linha do banco e o "agora".
 */
export function changeBlocker(row, { now, rules }, action = "Alterações") {
  if (!ACTIVE_STATUSES.includes(row.status)) {
    return conflict("NOT_CHANGEABLE", "Este agendamento não pode mais ser alterado pelo site.");
  }
  if (minutesUntil(now, row.appt_date, shortTime(row.start_time)) < rules.cancelMinHours * 60) {
    return conflict("CHANGE_WINDOW_CLOSED", `${action} pelo site só com ${rules.cancelMinHours}h de antecedência. …`);
  }
  return null;
}
```

**Por que devolver o erro em vez de lançar?** Porque a mesma função serve para dois usos:
- no cancelamento e na remarcação: `if (blocker) throw blocker;`
- na consulta por código: `canChange: !blocker` (só informa, não bloqueia)

Consequência: os códigos `CANCEL_WINDOW_CLOSED` e `NOT_CANCELLABLE` viraram `CHANGE_WINDOW_CLOSED` e `NOT_CHANGEABLE`, porque agora valem para as duas ações. O site não usava os nomes antigos, então nada quebrou.

> **Lição:** quando uma funcionalidade nova precisa de uma regra que já existe, extraia a regra para uma função e faça as duas chamarem ela. Assim, mudar a regra (ex.: de 24h para 12h) muda as duas de uma vez.

## 2. A remarcação no servidor

```js
export async function rescheduleByCode(code, input, { now, rules }) {
  const { phone, date, time } = input;
  assertBookableTime(date, time, { now, rules });          // regra barata, sem banco: antes da transação

  return withTransaction(async (conn) => {
    const [[row]] = await conn.query(`${SELECT_APPOINTMENT} WHERE a.code = ? FOR UPDATE`, [code]);
    if (!row) throw notFound("Agendamento não encontrado.");
    if (row.customer_phone !== phone) throw badRequest("O telefone não confere com o desta reserva.", { phone: … });

    const blocker = changeBlocker(row, { now, rules }, "Remarcações");
    if (blocker) throw blocker;

    const previous = { date: row.appt_date, time: shortTime(row.start_time) };
    if (previous.date === date && previous.time === time) throw badRequest("Escolha um horário diferente do atual.", …);

    await assertSlotOpen(conn, date, time);

    try {
      await conn.query("UPDATE appointments SET appt_date = ?, start_time = ?, status = 'pending' WHERE id = ?", [date, time, row.id]);
    } catch (err) {
      if (isSlotTaken(err)) throw conflict("SLOT_TAKEN", "Este horário acabou de ser reservado. …");
      throw err;
    }
    …
    return { ...toPublic(updated), previous };
  });
}
```

Pontos para estudar:

- **É um `UPDATE`, não "cancelar e criar outro".** O código da reserva continua o mesmo e não sobra um registro cancelado para trás. E o índice `uq_appointments_slot` (ver [04](04-banco-de-dados-mysql.md)) também vale para `UPDATE`: se o novo horário estiver ocupado, o banco recusa e a API responde `SLOT_TAKEN`. O horário antigo é liberado automaticamente, porque a linha deixou de ocupá-lo.
- **`FOR UPDATE`** trava a reserva durante a transação. Duas remarcações da mesma reserva ao mesmo tempo não se atropelam.
- **Telefone como segunda confirmação.** O código já identifica a reserva, mas quem só viu o código (num print, por exemplo) não consegue mudar o horário sem saber o telefone. A busca é **só por código** de propósito: buscar por telefone deixaria qualquer pessoa ver as reservas de um número que não é dela.
- **Volta para `pending`.** Se a Marina já tinha confirmado o horário antigo, o novo precisa de confirmação de novo.
- **`previous` na resposta.** O site usa para mostrar "de → para" e montar a mensagem de WhatsApp.

### Respostas possíveis

| Status | `code` | Quando |
|--------|--------|--------|
| 200 | | Remarcado; devolve `appointment` com `previous` |
| 404 | `NOT_FOUND` | Código não existe |
| 422 | `VALIDATION_ERROR` | Campo inválido, telefone não confere ou mesmo horário de antes |
| 409 | `CHANGE_WINDOW_CLOSED` | Menos de 24h para o horário original |
| 409 | `NOT_CHANGEABLE` | Reserva cancelada, concluída ou com falta |
| 409 | `SLOT_UNAVAILABLE` | Novo horário fora da grade, em dia bloqueado ou já passado |
| 409 | `SLOT_TAKEN` | Novo horário ocupado (inclusive em corrida) |
| 429 | `RATE_LIMITED` | Usa o mesmo limite de gravação do agendamento (10 a cada 15 min) |

## 3. A página `/remarcar`

### Reaproveitando estilos de outra página

```js
// Cards, horários, campos e resumo são os mesmos da página de agendamento.
import shared from "./BookingPage.module.css";
import styles from "./ReschedulePage.module.css";
```

Um CSS Module pode ser importado por mais de um componente. A página usa `shared.card`, `shared.slot`, `shared.control`… e só escreve em `ReschedulePage.module.css` o que é novo: o painel de busca, o cartão da reserva atual, a lista vertical de dias e a comparação "data anterior × nova data". Resultado: as duas telas ficam visualmente idênticas onde devem ser, e mudar o estilo de um horário muda nas duas.

### Fluxo de estados

```
lookup:  idle ──Localizar──▶ loading ──▶ found ──(canChange)──▶ agenda: loading ──▶ ready
                                  └──▶ error                                     └──▶ error (plano B: WhatsApp)
```

- **Código na URL:** a confirmação do agendamento tem o link `/remarcar?codigo=XXXX`. Ao abrir, a página busca sozinha (um `useEffect` que roda só na primeira carga).
- **`cleanCode`** deixa o campo só com letras e números, em maiúsculas, até 8 caracteres. A cliente pode colar "xqv2-awrn" que vira "XQV2AWRN".
- **`canChange` vem da API.** Se a reserva já não puder ser alterada, a página nem carrega a agenda: mostra o motivo e um botão para remarcar pelo WhatsApp, com a mensagem pronta.
- **Variável local `found`** dentro de `findAppointment`: diferencia "não achei a reserva" (erro na busca) de "achei, mas a agenda falhou" (plano B). Ler o estado do React dentro do `catch` não funcionaria, porque o valor ali é o da renderização anterior.
- **Erros que voltam do envio** seguem o padrão do agendamento: `SLOT_TAKEN` recarrega a grade e limpa o horário; `CHANGE_WINDOW_CLOSED` atualiza o cartão para "não pode mais alterar".

## 4. Como foi testado

**Testes unitários** (`npm test` em `server/`, 11 no total, 4 novos):
- reserva ativa com mais de 24h pode ser alterada;
- exatamente 24h antes ainda pode; 1 minuto depois, não;
- cancelada, concluída ou com falta não pode;
- `parseReschedule` recusa telefone, data e hora inválidos e limpa a máscara.

**Teste de ponta a ponta** contra a API e o MySQL locais (rodado 4 vezes, 14 de 14 verificações em todas):
cria reserva → consulta com `canChange` → consulta não expõe telefone → telefone errado (422) → mesmo horário (422) → fora da grade (409) → remarca e devolve `previous` → horário antigo liberado e novo ocupado → horário de outra cliente (`SLOT_TAKEN`) → **duas remarcações simultâneas para o mesmo horário: uma 200, outra 409** → reserva a menos de 24h bloqueada → cancelamento continua funcionando → remarcar cancelada (`NOT_CHANGEABLE`). Os dados de teste foram apagados no fim.

**Navegador:** a página foi percorrida num Edge headless (busca automática pelo código, validação, telefone errado, remarcação concluída), com prints em 1440px e 390px.

## Para pensar em evoluções

- Tela de **cancelamento** usando o mesmo modelo (exercício 15 do [10](10-glossario-e-exercicios.md)).
- Avisar a Marina automaticamente quando houver remarcação (hoje é pelo botão de WhatsApp).
- Guardar um histórico (`rescheduled_at`, data anterior) exigiria uma coluna nova e um script de migração, porque o `schema.sql` usa `CREATE TABLE IF NOT EXISTS` e não altera tabelas que já existem.
