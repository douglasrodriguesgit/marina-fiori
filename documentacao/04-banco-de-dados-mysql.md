# 04 · Banco de dados: MySQL e Docker

## Por que MySQL?

Um agendamento precisa de garantias que um arquivo JSON ou o `localStorage` do navegador não dão:
- os dados ficam num servidor, visíveis para todas as clientes ao mesmo tempo;
- **restrições** (chave única, chave estrangeira) impedem dados inconsistentes;
- **transações** garantem que um conjunto de operações acontece por inteiro ou não acontece.

## MySQL no Docker

**Docker** roda programas dentro de "containers" isolados. Em vez de instalar o MySQL no Windows, sobe-se um container pronto com um comando. O arquivo `server/docker-compose.yml` descreve esse container:

```yaml
services:
  mysql:
    image: mysql:8.4                              # imagem oficial, versão fixa
    container_name: marina-fiori-mysql
    restart: unless-stopped
    environment:
      MYSQL_DATABASE: ${DB_NAME:-marina_fiori}    # lê do .env; se vazio, usa o padrão
      MYSQL_USER: ${DB_USER:-marina}
      MYSQL_PASSWORD: ${DB_PASSWORD:?defina DB_PASSWORD no .env}   # ":?" = obrigatório
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD:?defina DB_ROOT_PASSWORD no .env}
      TZ: America/Sao_Paulo
    command: --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci
    ports:
      - "127.0.0.1:${DB_PORT:-3307}:3306"         # só acessível da própria máquina
    volumes:
      - marina_fiori_mysql:/var/lib/mysql         # os dados sobrevivem ao desligar
    healthcheck:
      test: ["CMD-SHELL", "mysqladmin ping -h 127.0.0.1 -u root -p$$MYSQL_ROOT_PASSWORD --silent"]
```

Pontos para estudar:
- **Porta 3307 por fora, 3306 por dentro.** Se você já tiver um MySQL instalado na 3306, não há conflito.
- **`127.0.0.1:`** na porta faz o banco aceitar conexões só do seu computador, não da rede.
- **Volume:** `npm run db:down` desliga o container, mas os dados ficam guardados no volume `marina_fiori_mysql`.
- **`utf8mb4`**: o "UTF-8 completo" do MySQL. O `utf8` antigo do MySQL não guarda emojis nem alguns caracteres.

Comandos (dentro de `server/`): `npm run db:up` liga, `npm run db:down` desliga.

## Criando as tabelas: `scripts/db-setup.js`

`npm run db:setup` lê `database/schema.sql` e `database/seed.sql` e executa no banco. Os dois arquivos são **idempotentes**: rodar de novo não quebra nem duplica nada.

- `CREATE TABLE IF NOT EXISTS` só cria se não existir.
- `INSERT IGNORE` não insere o que já existe (não sobrescreve um preço já alterado no banco).

O script também tenta criar o banco e, se não tiver permissão (comum em hospedagem gerenciada), segue com o banco existente:

```js
} catch (err) {
  if (!["ER_DBACCESS_DENIED_ERROR", "ER_ACCESS_DENIED_ERROR"].includes(err.code)) throw err;
  console.warn(`Sem permissão para criar o banco "${database}"; seguindo com o banco existente.`);
}
```

## As tabelas

```
 services ──┐                          customers ──┐
 (procedimentos)                       (clientes)  │
            │                                      │
            └──────────▶ appointments ◀────────────┘
                         (agendamentos)

 time_slots   (grade semanal: dia da semana + horário de início)
 blocked_dates (folgas e feriados)
```

| Tabela | Guarda | Detalhes importantes |
|--------|--------|----------------------|
| `services` | Procedimentos | `slug` único (`gel`, `fibra`, `blindagem`), preço em **centavos** |
| `time_slots` | Grade semanal | `weekday` 0 (domingo) a 6 (sábado) + `start_time`. Dia sem registro = fechado |
| `blocked_dates` | Datas sem atendimento | A própria data é a chave primária |
| `customers` | Clientes | Identificadas pelo telefone (`UNIQUE`), só dígitos com DDD |
| `appointments` | Agendamentos | Código único, status, data, horário, preço da época |

### Decisões de modelagem que valem estudar

**1. Preço em centavos (`price_cents INT`).** Números decimais em ponto flutuante erram contas simples (`0.1 + 0.2 = 0.30000000000000004` em JavaScript). Guardando R$ 120,00 como `12000`, toda conta é com inteiros. A formatação para "R$ 120" acontece só na tela.

**2. O agendamento copia preço e duração.** `appointments` tem seu próprio `price_cents` e `duration_min`. Se a Marina aumentar o preço amanhã, as reservas já feitas continuam com o valor combinado.

**3. Grade por horário de início.** Em vez de "aberto das 8h às 18h", cada horário possível é um registro (`08:00`, `09:30`, `11:00`…). Isso simplifica a consulta e permite desligar um horário específico (`active = 0`).

**4. Chaves estrangeiras.** `fk_appointments_customer` e `fk_appointments_service` impedem um agendamento que aponte para cliente ou serviço inexistentes.

**5. `ENUM` para o status.** `status ENUM('pending', 'confirmed', 'done', 'no_show', 'cancelled')`: o banco recusa qualquer outro valor.

## O truque contra horário duplicado: `slot_lock`

Este é o ponto mais interessante do banco. O problema: duas clientes abrem a agenda, veem 14h livre e clicam "Confirmar" no mesmo segundo. Se a API só fizesse "confere se está livre → insere", as duas consultas veriam o horário livre e as duas inseririam. Isso se chama **condição de corrida** (*race condition*).

A solução é deixar o **banco** garantir a regra com um índice único. Mas há um detalhe: um agendamento **cancelado** deve liberar o horário. Um índice único simples em `(appt_date, start_time)` impediria agendar de novo num horário que teve um cancelamento.

A solução usa uma **coluna gerada**:

```sql
slot_lock TINYINT GENERATED ALWAYS AS (IF(status = 'cancelled', NULL, 1)) STORED,
…
UNIQUE KEY uq_appointments_slot (appt_date, start_time, slot_lock),
```

- Agendamento ativo: `slot_lock = 1`. O índice impede dois ativos com mesma data e horário.
- Agendamento cancelado: `slot_lock = NULL`. **No MySQL, `NULL` nunca é igual a outro `NULL` em índice único**, então podem existir vários cancelados no mesmo horário, e mais um ativo.
- O MySQL calcula a coluna sozinho (`GENERATED ALWAYS`); ninguém precisa lembrar de atualizá-la.

Na API, o erro de chave duplicada vira uma resposta amigável:

```js
} catch (err) {
  // uq_appointments_slot: outra pessoa confirmou este horário primeiro.
  if (err.code === "ER_DUP_ENTRY" && String(err.message).includes("uq_appointments_slot")) {
    throw conflict("SLOT_TAKEN", "Este horário acabou de ser reservado. Escolha outro, por favor.");
  }
  throw err;
}
```

E a consulta de horários ocupados usa a mesma coluna: `WHERE slot_lock = 1`.

## Conectando pelo Node: pool de conexões

```js
// server/src/db.js
export const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  charset: "utf8mb4",
});
```

- **Pool:** em vez de abrir e fechar uma conexão a cada requisição (lento), o pool mantém até 10 conexões abertas e as empresta.
- **`dateStrings: true`:** o driver devolve `DATE` e `TIME` como texto (`"2026-11-28"`, `"08:00:00"`). Sem isso, ele converteria para objetos `Date` do JavaScript aplicando o fuso do servidor, o que pode mudar o dia. Mais em [06-regras-de-negocio-e-datas.md](06-regras-de-negocio-e-datas.md).

### Consultas parametrizadas

Toda consulta usa `?` no lugar dos valores:

```js
await conn.query(
  "SELECT id FROM time_slots WHERE weekday = ? AND start_time = ? AND active = 1",
  [weekdayOf(date), time],
);
```

O driver envia os valores separados do SQL, então um texto malicioso nunca vira comando. Isso protege contra **SQL injection** (ver [07-seguranca.md](07-seguranca.md)).

O retorno de `query` é `[linhas, campos]`. Por isso aparece muito a desestruturação dupla:

```js
const [[service]] = await conn.query("SELECT … WHERE slug = ?", [serviceId]);
//     ^^ primeira linha do array de linhas
```

## Transações

Criar um agendamento envolve várias operações: buscar o serviço, conferir a grade, cadastrar a cliente, contar agendamentos abertos e inserir. Se algo falhar no meio, nada pode ficar gravado pela metade (por exemplo, uma cliente cadastrada sem agendamento).

```js
// server/src/db.js
export async function withTransaction(fn) {
  const conn = await pool.getConnection();   // uma conexão só para esta transação
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();                      // deu tudo certo: grava
    return result;
  } catch (err) {
    await conn.rollback();                    // algo falhou: desfaz tudo
    throw err;
  } finally {
    conn.release();                           // devolve a conexão ao pool, sempre
  }
}
```

Uso: `return withTransaction(async (conn) => { … todas as consultas usam conn … });`

### `SELECT … FOR UPDATE`

No cancelamento, a linha é lida com trava:

```js
const [[row]] = await conn.query(`${SELECT_APPOINTMENT} WHERE a.code = ? FOR UPDATE`, [code]);
```

`FOR UPDATE` trava aquela linha até o fim da transação. Se duas requisições tentarem cancelar a mesma reserva ao mesmo tempo, a segunda espera a primeira terminar e já lê o status atualizado.

### Upsert da cliente

```sql
INSERT INTO customers (name, phone) VALUES (?, ?)
ON DUPLICATE KEY UPDATE name = VALUES(name), id = LAST_INSERT_ID(id)
```

- Telefone novo: cadastra.
- Telefone que já existe: atualiza o nome.
- O truque `id = LAST_INSERT_ID(id)` faz o `insertId` devolver o id da cliente existente, assim a API sempre tem o id certo sem uma segunda consulta.

## Consultas com JOIN

Para devolver um agendamento com o nome do serviço e da cliente, junta-se as três tabelas:

```sql
SELECT a.id, a.code, a.status, a.appt_date, a.start_time, …,
       s.slug AS service_slug, s.name AS service_name,
       c.name AS customer_name, c.phone AS customer_phone
  FROM appointments a
  JOIN services s  ON s.id = a.service_id
  JOIN customers c ON c.id = a.customer_id
```

E o índice `ix_appointments_customer (customer_id, status, appt_date)` existe para deixar rápida a contagem de agendamentos abertos por cliente.
