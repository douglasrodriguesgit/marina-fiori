# 03 · Back-end: Node.js e Express

A API fica na pasta `server/`. Ela é um projeto Node separado do site, com seu próprio `package.json`.

## Node.js 20+ com ES Modules

```json
// server/package.json
"type": "module",
"engines": { "node": ">=20" },
"scripts": {
  "dev": "node --watch src/index.js",
  "start": "node src/index.js",
  "test": "node --test"
}
```

- `"type": "module"` permite usar `import`/`export` (o mesmo padrão do front) em vez de `require`.
- `node --watch` reinicia o servidor a cada arquivo salvo. Antes isso exigia o pacote `nodemon`; desde o Node 18 é nativo.
- `node --test` roda os testes com o executor nativo do Node, sem Jest ou Mocha.
- Módulos nativos são importados com prefixo `node:` (`node:crypto`, `node:fs/promises`), que deixa claro que não é um pacote do npm.

## Dependências e o papel de cada uma

| Pacote | Papel |
|--------|-------|
| `express` | Servidor HTTP, rotas e middlewares |
| `mysql2` | Conecta no MySQL; a versão `mysql2/promise` funciona com `async/await` |
| `dotenv` | Lê o arquivo `.env` para `process.env` |
| `cors` | Diz ao navegador quais sites podem chamar a API |
| `helmet` | Adiciona cabeçalhos HTTP de segurança |
| `express-rate-limit` | Limita quantas requisições um IP pode fazer |

## Ligando o servidor: `src/index.js`

```js
const server = createApp().listen(config.port, () => {
  console.log(`API de agendamento em http://localhost:${config.port}/api`);
});

// Testa o banco logo de cara e avisa no terminal se não conectou
pool.query("SELECT 1")
  .then(() => console.log(`MySQL conectado em …`))
  .catch((err) => console.error(`MySQL indisponível (${err.code}). Confira o .env e rode "npm run db:up".`));

// Encerramento elegante: para de aceitar conexões e fecha o pool do banco
const shutdown = () => { server.close(() => pool.end().finally(() => process.exit(0))); };
process.on("SIGINT", shutdown);   // Ctrl+C
process.on("SIGTERM", shutdown);  // hospedagem desligando o processo
```

Separar `createApp()` (em `app.js`) de `listen()` (em `index.js`) é um padrão comum: permite criar o app em testes sem abrir porta.

## Configuração: `src/config.js` e o `.env`

Nada sensível fica no código. Senhas, porta e regras vêm do `.env`, que **não vai para o Git** (está no `.gitignore`). O que vai para o Git é o `.env.example`, um modelo sem valores reais.

```js
import "dotenv/config";   // carrega o .env para process.env

const int = (value, fallback) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export const config = {
  port: int(process.env.PORT, 3333),
  corsOrigins: list(process.env.CORS_ORIGINS || "http://localhost:5173"),
  db: { host: …, port: …, user: …, password: …, database: … },
  timezone: process.env.APP_TIMEZONE || "America/Sao_Paulo",
  bookingWindowDays: int(process.env.BOOKING_WINDOW_DAYS, 30) || 30,
  minLeadMinutes: int(process.env.MIN_LEAD_MINUTES, 120),
  cancelMinHours: int(process.env.CANCEL_MIN_HOURS, 24),
  maxActivePerPhone: int(process.env.MAX_ACTIVE_PER_PHONE, 2) || 2,
  adminToken: process.env.ADMIN_TOKEN || "",
};
```

Pontos de estudo:
- **Tudo que vem do `process.env` é texto.** Por isso a função `int()` converte e tem um valor padrão caso a variável esteja vazia ou inválida.
- **Um único lugar lê o ambiente.** O resto do código importa `config`, o que facilita saber quais variáveis existem.
- **Regras de negócio configuráveis** (janela de 30 dias, 2h de antecedência…) mudam sem mexer no código.

## Montando o Express: `src/app.js`

O Express funciona como uma **esteira de middlewares**: cada requisição passa por eles na ordem em que foram registrados com `app.use`. Cada middleware pode responder, modificar a requisição ou chamar `next()` para passar adiante.

```js
export function createApp() {
  const app = express();

  app.set("trust proxy", 1);          // atrás de proxy (Render, Nginx), usa o IP real da cliente
  app.disable("x-powered-by");        // não anuncia que é Express

  app.use(helmet());                                     // 1. cabeçalhos de segurança
  app.use(cors({ origin: config.corsOrigins, … }));      // 2. quem pode chamar
  app.use(express.json({ limit: "10kb" }));              // 3. lê o corpo JSON (máx. 10 kB)

  app.use("/api/admin", adminRoutes);                    // 4. rotas da Marina (com token)
  app.use("/api", publicRoutes);                         // 5. rotas do site

  app.use((req, res) => {                                // 6. nenhuma rota respondeu → 404
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Rota não encontrada." } });
  });

  app.use((err, req, res, next) => { … });               // 7. tratador de erros (4 parâmetros)
  return app;
}
```

A ordem importa: `/api/admin` vem antes de `/api` para que as rotas de admin passem pelo middleware de token delas.

## Rotas: `src/routes/`

Um `Router` é um "mini app" com suas próprias rotas, montado sob um prefixo.

### Rotas públicas (`routes/public.js`, usadas pelo site)

| Método | Rota | O que faz |
|--------|------|-----------|
| GET | `/api/health` | Confere se a API e o banco estão no ar |
| GET | `/api/services` | Lista os procedimentos ativos com preço e duração |
| GET | `/api/availability` | Agenda dos próximos 30 dias, com o status de cada horário |
| POST | `/api/appointments` | Cria um agendamento |
| GET | `/api/appointments/:code` | Consulta um agendamento pelo código |
| POST | `/api/appointments/:code/cancel` | Cancela pelo código (respeitando 24h) |

Exemplo de rota completa:

```js
router.post(
  "/appointments",
  writeLimiter,                           // middleware só desta rota: máx. 10 por 15 min
  asyncHandler(async (req, res) => {
    const input = parseBooking(req.body); // valida e limpa os dados (ou lança erro 422)
    const appointment = await createAppointment(input, context());
    res.status(201).json({ appointment }); // 201 = Created
  }),
);
```

Repare que **a rota é fina**: valida, chama o serviço e responde. A regra de negócio fica em `services/appointments.js`.

### Rotas de admin (`routes/admin.js`, para a Marina)

Todas exigem o cabeçalho `Authorization: Bearer <ADMIN_TOKEN>`.

| Método | Rota | O que faz |
|--------|------|-----------|
| GET | `/api/admin/appointments?from=&to=&status=` | Lista agendamentos (com telefone) |
| PATCH | `/api/admin/appointments/:id` | Muda o status (`confirmed`, `done`, `no_show`, `cancelled`…) |
| GET | `/api/admin/blocked-dates` | Lista folgas e feriados futuros |
| POST | `/api/admin/blocked-dates` | Bloqueia uma data |
| DELETE | `/api/admin/blocked-dates/:date` | Desbloqueia uma data |

O `router.use(...)` no topo do arquivo é um middleware que roda antes de **todas** as rotas desse router: se o token estiver errado, responde 401 e a rota nem é executada. Detalhes em [07-seguranca.md](07-seguranca.md).

Testando com `curl`:

```bash
curl http://localhost:3333/api/health
curl -H "Authorization: Bearer SEU_TOKEN" "http://localhost:3333/api/admin/appointments?status=pending"
```

## Tratamento de erros

### Uma classe de erro com status HTTP

```js
// src/lib/errors.js
export class HttpError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;   // 404, 409, 422…
    this.code = code;       // código estável que o front pode testar: "SLOT_TAKEN"
    this.fields = fields;   // erros por campo: { phone: "Informe um telefone com DDD." }
  }
}

export const badRequest = (message, fields) => new HttpError(422, "VALIDATION_ERROR", message, fields);
export const notFound   = (message) => new HttpError(404, "NOT_FOUND", message);
export const conflict   = (code, message) => new HttpError(409, code, message);
```

Em qualquer ponto da regra, basta `throw conflict("SLOT_TAKEN", "Este horário acabou de ser reservado…")`.

### O problema do `async` no Express 4

O Express 4 **não captura erros de funções `async`**: se uma Promise for rejeitada, a requisição fica pendurada. A solução é um pequeno embrulho:

```js
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
```

`catch(next)` entrega o erro ao tratador de erros do Express. (No Express 5 isso já é automático.)

### O tratador central

Um middleware com **quatro parâmetros** `(err, req, res, next)` é reconhecido pelo Express como tratador de erro:

```js
app.use((err, req, res, next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message, fields: err.fields } });
  }
  if (err.type === "entity.parse.failed" || err.type === "entity.too.large") {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Corpo da requisição inválido." } });
  }
  console.error(err);  // erro inesperado: registra no log…
  return res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Erro interno. Tente novamente." } });
  // …mas não mostra detalhes técnicos para quem chamou
});
```

Resultado: **toda resposta de erro tem o mesmo formato**, o que simplifica muito o front-end:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Confira os dados informados.", "fields": { "phone": "Informe um telefone com DDD." } } }
```

### Códigos HTTP usados

| Código | Significado no projeto |
|--------|------------------------|
| 200 | OK |
| 201 | Agendamento ou bloqueio criado |
| 204 | Data desbloqueada (sem corpo) |
| 400 | JSON malformado ou grande demais |
| 401 | Token de admin inválido |
| 404 | Rota ou agendamento não encontrado |
| 409 | Conflito: horário ocupado, fora da grade, limite por telefone, fora do prazo de cancelamento |
| 422 | Dados inválidos (com `fields` por campo) |
| 429 | Muitas tentativas (rate limit) |
| 500 | Erro inesperado |
| 503 | Admin desligado (sem `ADMIN_TOKEN`) |

## Validação de entrada: `src/lib/validate.js`

Nunca confie no que chega na requisição. `parseBooking` valida **e limpa** os dados, devolvendo todos os erros de uma vez:

```js
export function parseBooking(body) {
  const fields = {};
  const name = String(data.name ?? "").replace(/\s+/g, " ").trim();   // tira espaços duplicados
  if (name.length < 2) fields.name = "Informe seu nome completo.";

  const phone = normalizePhone(data.phone);                           // "(19) 99876-5432" → "19998765432"
  if (!phone) fields.phone = "Informe um telefone com DDD.";

  if (!/^[a-z0-9-]{1,40}$/.test(serviceId)) fields.serviceId = "Escolha o procedimento.";
  if (!isValidDate(date)) fields.date = "Escolha uma data.";
  if (!isValidTime(time)) fields.time = "Escolha um horário.";

  if (Object.keys(fields).length > 0) throw badRequest("Confira os dados informados.", fields);
  return { name, phone, serviceId, date, time, notes: notes || null };
}
```

`normalizePhone` aceita máscara e DDI (`+55 19 3232-1010` vira `1932321010`) e recusa número sem DDD. Guardar o telefone sempre no mesmo formato é o que permite usá-lo como identificador da cliente.

## Serviços: onde moram as regras

- `services/availability.js`: monta a agenda (ver [06-regras-de-negocio-e-datas.md](06-regras-de-negocio-e-datas.md)).
- `services/appointments.js`: cria, consulta, cancela e lista agendamentos (ver [04-banco-de-dados-mysql.md](04-banco-de-dados-mysql.md) para a parte de transação).

O código da reserva é gerado com `crypto.randomInt` (aleatório seguro) e um alfabeto sem caracteres confusos:

```js
// Sem 0/O e 1/I/L, para o código ser fácil de ditar pelo WhatsApp.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 8 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("");
```

E há duas "visões" do mesmo agendamento: `toPublic` (sem telefone, para o site) e `toAdmin` (com telefone e observações, só para a Marina). Assim, um dado pessoal nunca sai por uma rota pública por engano.
