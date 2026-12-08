# 06 · Regras de negócio e o problema das datas

## As regras da agenda

Todas configuráveis no `server/.env`:

| Regra | Variável | Padrão | Onde é aplicada |
|-------|----------|--------|-----------------|
| Agendar até X dias à frente | `BOOKING_WINDOW_DAYS` | 30 | `availability.js` (quantos dias mostrar) e `createAppointment` (recusa data além) |
| Antecedência mínima para agendar | `MIN_LEAD_MINUTES` | 120 (2h) | Horário a menos de 2h aparece como `past` e é recusado |
| Antecedência mínima para cancelar ou remarcar | `CANCEL_MIN_HOURS` | 24 | `changeBlocker` → `CHANGE_WINDOW_CLOSED` (usado por `cancelByCode` e `rescheduleByCode`) |
| Máximo de reservas futuras por telefone | `MAX_ACTIVE_PER_PHONE` | 2 | `createAppointment` responde `TOO_MANY_APPOINTMENTS` |
| Fuso do atelier | `APP_TIMEZONE` | `America/Sao_Paulo` | Cálculo de "hoje" e "agora" |

Outras regras que vêm dos dados:
- **Grade semanal** (tabela `time_slots`): seg. a sex. 08:00, 09:30, 11:00, 13:30, 15:00, 16:30; sáb. e dom. 08:00 e 09:30. Atendimentos de 1h30.
- **Datas bloqueadas** (tabela `blocked_dates`): o dia fica fechado.
- **Status do agendamento:** nasce `pending`; a Marina muda para `confirmed`, `done` (atendido), `no_show` (faltou) ou `cancelled`. Só `pending` e `confirmed` contam como "em aberto" e só eles podem ser cancelados pela cliente.

### Defesa em profundidade

A mesma regra é conferida em mais de um lugar, cada um com seu papel:

```
Tela (React)        → só mostra como clicável o que a API marcou como "free"
API (createAppointment) → revalida janela, antecedência, grade, bloqueio, limite por telefone
Banco (índice único)    → garante que dois ativos nunca ocupem o mesmo horário, mesmo em corrida
```

## Montando a agenda: uma função pura

`server/src/services/availability.js` separa o trabalho em duas funções:

- `loadAvailability(db, …)`: **busca** os dados no MySQL (3 consultas).
- `buildAvailability({ slots, blocked, booked, now, days, minLeadMinutes })`: **calcula** a agenda. Não acessa banco, não lê o relógio, não tem efeitos colaterais.

```js
export function buildAvailability({ slots, blocked, booked, now, days, minLeadMinutes }) {
  const blockedSet = new Set(blocked);                               // busca rápida O(1)
  const bookedSet = new Set(booked.map((b) => `${b.date} ${b.time}`));
  const byWeekday = new Map();                                       // weekday → ["08:00", "09:30", …]
  for (const slot of slots) { … }

  const result = [];
  for (let i = 0; i < days; i += 1) {
    const date = addDays(now.date, i);
    const times = blockedSet.has(date) ? [] : byWeekday.get(weekdayOf(date)) || [];
    const daySlots = times.map((time) => {
      let status = "free";
      if (bookedSet.has(`${date} ${time}`)) status = "booked";
      else if (minutesUntil(now, date, time) < minLeadMinutes) status = "past";
      return { time, period: periodOf(time), status };
    });
    result.push({ date, weekday: weekdayOf(date), open: times.length > 0,
                  free: daySlots.filter((s) => s.status === "free").length, slots: daySlots });
  }
  return result;
}
```

Por que isso é bom:
- **Testável sem banco:** o teste passa listas prontas e um "agora" fixo, e confere o resultado.
- **Previsível:** mesma entrada, mesma saída. O "agora" é um parâmetro, não `new Date()` lá dentro, então o teste não depende do horário em que roda.
- **`Set` e `Map`** em vez de procurar em arrays a cada horário: 30 dias × 6 horários fica instantâneo.

## O problema do fuso horário

Esta é uma das partes mais sutis do projeto e vale estudar com calma.

### O problema

- O servidor pode estar em qualquer lugar. Serviços como Render e Railway costumam rodar em **UTC** (3 horas à frente de Brasília).
- Às 22h de sexta em Campinas, já são 01h de sábado em UTC.
- Se a API usasse `new Date()` "puro" para saber que dia é hoje, ela acharia que já é sábado: esconderia horários de sexta e liberaria um dia a mais no fim da janela.

### A solução: calcular "agora" no fuso do atelier

```js
// server/src/lib/time.js
export function nowInZone(timeZone, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,                                   // "America/Sao_Paulo"
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const get = (type) => parts.find((p) => p.type === type).value;
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,     // "2026-11-27"
    minutes: Number(get("hour")) * 60 + Number(get("minute")), // minutos desde a meia-noite
  };
}
```

- `Intl.DateTimeFormat` é nativo do JavaScript e conhece todos os fusos, inclusive mudanças de horário de verão. Não precisa de biblioteca (moment, date-fns-tz, luxon).
- O locale `en-CA` é usado só porque formata a data como `AAAA-MM-DD`.
- `hourCycle: "h23"` evita que meia-noite apareça como `24`.

O teste comprova:

```js
test("nowInZone usa o fuso do atelier, não o do servidor", () => {
  // 02:30 UTC ainda é 23:30 do dia anterior em São Paulo (UTC-3).
  const at = nowInZone("America/Sao_Paulo", new Date("2026-11-28T02:30:00Z"));
  assert.deepEqual(at, { date: "2026-11-27", minutes: 23 * 60 + 30 });
});
```

### Datas como texto, contas em UTC

A regra do projeto, escrita no topo de `time.js`:

> Datas trafegam como "YYYY-MM-DD" e horários como "HH:MM", sempre no fuso do atelier. Nada aqui depende do fuso do servidor.

Para somar dias ou descobrir o dia da semana, o código cria a data **à meia-noite UTC** e usa só os métodos `UTC`:

```js
export function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`);   // o "Z" fixa em UTC
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const weekdayOf = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();
```

Sem o `Z`, `new Date("2026-11-28T00:00:00")` seria interpretado no fuso da máquina, e o resultado mudaria de servidor para servidor. Com UTC dos dois lados, a conta é só de calendário, sem fuso.

O front segue a mesma regra em `src/lib/booking.js` (`dateParts` usa `getUTCDay()`), para que a cliente veja o mesmo dia da semana que a API calculou, esteja ela em qualquer fuso.

### Comparando "daqui a quanto tempo"

```js
/** Minutos entre `from` e o horário (date, time); negativo se já passou. */
export function minutesUntil(from, date, time) {
  const dayMs = 24 * 60 * 60 * 1000;
  const days = Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${from.date}T00:00:00Z`)) / dayMs);
  return days * 24 * 60 + timeToMinutes(time) - from.minutes;
}
```

Com isso, "falta menos de 2h?" e "faltam menos de 24h?" viram comparações de números inteiros.

### Strings de data podem ser comparadas direto

Como o formato é `AAAA-MM-DD` (do maior para o menor), a ordem alfabética é a ordem cronológica:

```js
if (date < now.date || date > addDays(now.date, rules.bookingWindowDays - 1)) { … }
```

### Validando que a data existe

```js
export function isValidDate(value) {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
```

`new Date("2026-02-30")` não dá erro: o JavaScript "transborda" para 2 de março. Comparar de volta com o texto original pega esse caso. O teste confere: `isValidDate("2026-02-30") === false`.

## Limitações conhecidas (para pensar em evoluções)

- Todos os procedimentos têm 1h30 fixa. Durações diferentes exigiriam reservar intervalos, não só horários de início.
- Não há tela para a cliente cancelar: a rota `POST /appointments/:code/cancel` existe, falta a página. (A remarcação já tem tela: ver [11-remarcacao.md](11-remarcacao.md).)
- Não há painel para a Marina: hoje ela usa as rotas `/api/admin` (via `curl` ou Postman) ou o banco direto.
- Não há lembrete automático: exigiria um provedor de mensagens pago.
