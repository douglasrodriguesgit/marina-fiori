# 07: Sistema de agendamento

Agenda online do atelier: a cliente escolhe dia, horário e procedimento em `/agendar` e a reserva fica gravada no MySQL. Implementado em 27/11/2026, seguindo o mockup `imagens_layout/agendamento.png`. Substitui a "Fase 1" (pedido só por WhatsApp) descrita em `04-paginas.md`.

## Visão geral

```
Navegador (React, /agendar)
   │  fetch JSON  →  /api/...
   ▼
API Node + Express (server/, porta 3333)
   │  mysql2 (pool de conexões)
   ▼
MySQL 8 (Docker local na porta 3307, ou banco hospedado)
```

- O site continua estático (Vite + React, GitHub Pages). A API é um processo separado, na pasta `server/`, com `package.json` e dependências próprias.
- Em desenvolvimento, o Vite encaminha `/api` para `http://localhost:3333` (`vite.config.js`), então não há CORS nem URL fixa no código.
- Em produção, o front lê o endereço da API de `VITE_API_URL` no momento do build.
- Se a API não responder, a página mostra "agenda indisponível" com o botão de WhatsApp. O site nunca fica sem caminho de contato.

## O que foi usado

| Peça | Tecnologia | Por quê |
|------|-----------|---------|
| Runtime | Node.js 20+ (testado no 24), ES Modules | Pedido do projeto; mesma linguagem do front |
| HTTP | Express 4 | Framework mais conhecido do Node; rotas simples |
| Banco | MySQL 8.4 | Pedido do projeto |
| Driver | `mysql2` (API de promises, pool, prepared statements) | Sem ORM: são 5 tabelas e SQL direto fica mais fácil de ler e auditar |
| Segurança | `helmet` (cabeçalhos), `cors` (lista de origens), `express-rate-limit` | Proteções padrão de API pública |
| Config | `dotenv` (`server/.env`) | Senhas e regras fora do código |
| Banco local | Docker Compose (`server/docker-compose.yml`) | Sobe o MySQL com um comando, sem instalar nada |
| Testes | `node:test` (nativo) | Sem dependência extra |
| Front | React 18, CSS Modules, `lucide-react`, `fetch` nativo | O que o projeto já usava; nenhuma dependência nova no front |

## Estrutura de arquivos

```
server/
├── .env.example            # modelo de configuração (copiar para .env)
├── docker-compose.yml      # MySQL local
├── database/
│   ├── schema.sql          # tabelas
│   └── seed.sql            # procedimentos e grade semanal iniciais
├── scripts/db-setup.js     # aplica schema.sql + seed.sql
├── src/
│   ├── index.js            # sobe o servidor
│   ├── app.js              # Express: middlewares, rotas, tratamento de erro
│   ├── config.js           # leitura do .env
│   ├── db.js               # pool mysql2 + helper de transação
│   ├── lib/
│   │   ├── time.js         # datas e horas no fuso do atelier
│   │   ├── validate.js     # validação do formulário
│   │   └── errors.js       # HttpError e asyncHandler
│   ├── services/
│   │   ├── availability.js # monta a agenda (função pura + leitura do banco)
│   │   └── appointments.js # criar, consultar, cancelar, admin
│   └── routes/
│       ├── public.js       # rotas usadas pelo site
│       └── admin.js        # rotas protegidas por token
└── test/availability.test.js

src/ (front)
├── lib/api.js              # cliente da API (fetch + ApiError)
├── lib/booking.js          # formatação de data/preço, máscara de telefone, validação
├── pages/BookingPage.jsx   # página /agendar
└── pages/BookingPage.module.css
```

## Banco de dados

Cinco tabelas (`server/database/schema.sql`):

| Tabela | Guarda | Observações |
|--------|--------|-------------|
| `services` | Procedimentos: `slug`, nome, `price_cents`, `duration_min`, `active` | Preço em centavos (inteiro) |
| `time_slots` | Grade semanal: um registro por `weekday` (0 = domingo … 6 = sábado) + `start_time` | Dia sem horário ativo = fechado |
| `blocked_dates` | Datas sem atendimento (feriado, folga) | Fecha o dia inteiro |
| `customers` | Clientes: nome e telefone (único, só dígitos com DDD) | Agendar de novo com o mesmo telefone atualiza o nome |
| `appointments` | Agendamentos: cliente, procedimento, data, hora, `status`, código de 8 caracteres | Guarda preço e duração do momento da reserva |

`status` de um agendamento: `pending` (reservado pelo site) → `confirmed` (Marina confirmou) → `done` / `no_show`, ou `cancelled`.

### Como o horário duplicado é impedido

Este é o ponto mais importante do sistema. A tabela `appointments` tem uma coluna gerada:

```sql
slot_lock TINYINT GENERATED ALWAYS AS (IF(status = 'cancelled', NULL, 1)) STORED,
UNIQUE KEY uq_appointments_slot (appt_date, start_time, slot_lock)
```

- Agendamento ativo → `slot_lock = 1` → o índice único recusa um segundo registro na mesma data e hora.
- Agendamento cancelado → `slot_lock = NULL` → o MySQL permite vários `NULL` em índice único, então o horário volta a ficar livre e o histórico do cancelamento continua na tabela.

Quem garante é o banco, não o código. Se duas pessoas clicarem em "Confirmar" no mesmo instante, uma recebe `201` e a outra `409 SLOT_TAKEN` (testado com duas requisições simultâneas).

### Dados iniciais

`seed.sql` cadastra os três procedimentos de `src/data/services.js` (R$ 90, R$ 120, R$ 130; 1h30 cada) e a grade semanal montada a partir do horário publicado em `src/data/site.js`:

- Segunda a sexta: 08:00, 09:30, 11:00, 13:30, 15:00, 16:30
- Sábado e domingo: 08:00, 09:30

**A grade é uma suposição a confirmar com a Marina** (os horários do site ainda constam como pendentes em `06-pendencias-conteudo.md`). Para mudar, edite a tabela `time_slots`:

```sql
-- fechar domingo e segunda
UPDATE time_slots SET active = 0 WHERE weekday IN (0, 1);
-- abrir um horário novo na terça às 18:00
INSERT INTO time_slots (weekday, start_time) VALUES (2, '18:00');
```

Preços e horários passam a existir em dois lugares: no banco (usado pela agenda) e em `src/data/services.js` / `site.js` (usados pela página de preços e pelo rodapé). Ao mudar um, mude o outro.

## Regras de negócio

Todas configuráveis em `server/.env` e sempre conferidas no servidor (a tela só reflete o que a API libera):

| Regra | Variável | Padrão |
|-------|----------|--------|
| Até quantos dias à frente se pode agendar | `BOOKING_WINDOW_DAYS` | 30 |
| Antecedência mínima para agendar | `MIN_LEAD_MINUTES` | 120 min |
| Antecedência mínima para cancelar pelo código | `CANCEL_MIN_HOURS` | 24 h |
| Agendamentos futuros em aberto por telefone | `MAX_ACTIVE_PER_PHONE` | 2 |
| Fuso para calcular "hoje" e "já passou" | `APP_TIMEZONE` | `America/Sao_Paulo` |

Datas trafegam como `AAAA-MM-DD` e horas como `HH:MM`, sempre no fuso do atelier. O servidor nunca depende do próprio relógio local (`lib/time.js` usa `Intl.DateTimeFormat` com o fuso configurado), então funciona igual em hospedagem em UTC.

## API

Base: `/api`. Respostas em JSON. Erros no formato `{ "error": { "code", "message", "fields" } }`.

### Rotas públicas (usadas pelo site)

| Método e rota | O que faz |
|---------------|-----------|
| `GET /health` | Confere se a API e o banco respondem |
| `GET /services` | Lista os procedimentos ativos |
| `GET /availability` | Agenda dos próximos 30 dias: cada dia com `open`, `free` (vagas) e `slots` |
| `POST /appointments` | Cria o agendamento |
| `GET /appointments/:code` | Consulta pelo código |
| `POST /appointments/:code/cancel` | Cancela pelo código (respeita as 24h) |

Cada horário em `/availability` tem `status`: `free`, `booked` (já agendado) ou `past` (passou ou está dentro da antecedência mínima).

Exemplo de criação:

```http
POST /api/appointments
Content-Type: application/json

{ "name": "Carolina Mendonça", "phone": "(19) 99876-5432",
  "serviceId": "fibra", "date": "2026-11-30", "time": "09:30" }
```

```json
{ "appointment": { "code": "JPVJREXA", "status": "pending", "date": "2026-11-30",
  "time": "09:30", "durationMin": 90,
  "service": { "id": "fibra", "name": "Fibra de Vidro", "priceCents": 12000 },
  "customer": { "name": "Carolina Mendonça" } } }
```

| Status | `code` | Quando |
|--------|--------|--------|
| 422 | `VALIDATION_ERROR` | Campo inválido; `fields` diz qual |
| 409 | `SLOT_TAKEN` | Outra pessoa reservou o horário primeiro |
| 409 | `SLOT_UNAVAILABLE` | Dia fechado, horário fora da grade ou já passado |
| 409 | `TOO_MANY_APPOINTMENTS` | Telefone já tem 2 agendamentos em aberto |
| 409 | `CHANGE_WINDOW_CLOSED` | Cancelamento ou remarcação com menos de 24h |
| 409 | `NOT_CHANGEABLE` | Reserva cancelada, concluída ou com falta (não pode cancelar nem remarcar) |

**Remarcação** (`POST /api/appointments/:code/reschedule`, corpo `{ phone, date, time }`): exige o telefone do agendamento, as mesmas 24h do cancelamento e as mesmas regras de horário de um agendamento novo. A reserva volta para `pending`. Página: `/remarcar` (`ReschedulePage.jsx`). Detalhes em `documentacao/11-remarcacao.md`.
| 429 | `RATE_LIMITED` | Mais de 10 gravações em 15 min pelo mesmo IP |

### Rotas de admin

Exigem `Authorization: Bearer <ADMIN_TOKEN>`. Com `ADMIN_TOKEN` vazio, respondem `503`.

| Método e rota | O que faz |
|---------------|-----------|
| `GET /admin/appointments?from=&to=&status=` | Lista agendamentos com nome e telefone da cliente |
| `PATCH /admin/appointments/:id` com `{ "status": "confirmed" }` | Muda o status (confirmar, concluir, cancelar) |
| `GET /admin/blocked-dates` | Lista datas bloqueadas |
| `POST /admin/blocked-dates` com `{ "date", "reason" }` | Bloqueia um dia |
| `DELETE /admin/blocked-dates/:date` | Desbloqueia |

Exemplo:

```bash
curl -H "Authorization: Bearer $ADMIN_TOKEN" "http://localhost:3333/api/admin/appointments?from=2026-11-27&to=2026-12-27"
```

## Front-end

- Rota nova `/agendar` (`BookingPage.jsx`), com os três passos do mockup: data (6 dias por página, com vagas ou "Fechado"/"Lotado"), horário (Livre / Selecionado / Agendado / Encerrado) e dados (nome, telefone com máscara, procedimento, resumo).
- Ao carregar, busca `/availability` e `/services` e já seleciona o primeiro dia com vaga. `?servico=fibra` na URL pré-seleciona o procedimento (usado pelos botões "Agendar este" da página de preços).
- Depois de reservar, o terceiro card mostra o código da reserva e o botão **"Avisar a Marina"**, que abre o WhatsApp com a mensagem pronta (procedimento, data, hora e código).
- Se o horário for tomado durante o preenchimento, a página mostra o aviso, recarrega a grade e pede outra escolha.
- Os botões de agendamento do site (header, rodapé, Home, Sobre, Portfólio, Depoimentos, Preços, 404) agora levam para `/agendar`. Os links de dúvida continuam no WhatsApp.

Diferenças em relação ao mockup, de propósito:

- **Sem link "Agendar Horário" no menu nem ícone de usuário**: o header já tem o botão "Agendar horário" e não existe login (decisão 5 do `README.md` desta pasta).
- **Texto do lembrete**: o mockup promete "lembretes pelo WhatsApp 2 horas antes". Não há envio automático de WhatsApp, então o texto diz que a Marina confirma pelo WhatsApp.
- **Fotos dos cards finais**: usam fotos do portfólio, porque não há foto do espaço do atelier nos assets.

## Como rodar

Pré-requisitos: Node 20+ e Docker Desktop aberto.

```bash
# 1. API e banco (uma vez)
cd server
npm install
cp .env.example .env        # troque as senhas e defina ADMIN_TOKEN
npm run db:up               # sobe o MySQL no Docker (porta 3307)
npm run db:setup            # cria tabelas e dados iniciais

# 2. No dia a dia: dois terminais na raiz do projeto
npm run dev:api             # API em http://localhost:3333
npm run dev                 # site em http://localhost:5173/marina-fiori/
```

Outros comandos, dentro de `server/`: `npm test` (testes unitários), `npm run db:down` (para o MySQL; os dados ficam no volume do Docker).

Sem Docker, aponte `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME` do `.env` para qualquer MySQL 8 e rode `npm run db:setup`.

## Colocar em produção

O GitHub Pages só serve arquivos estáticos, então a API e o banco precisam de hospedagem própria:

1. Hospede a pasta `server/` em um serviço com Node (Render, Railway, Fly.io, VPS) e um MySQL 8 gerenciado.
2. Configure as variáveis do `.env` no painel do serviço. `CORS_ORIGINS` deve conter `https://douglasrodriguesgit.github.io`.
3. Rode `npm run db:setup` uma vez contra o banco de produção.
4. No build do site, defina `VITE_API_URL=https://<endereço-da-api>/api` (arquivo `.env.production` na raiz ou variável de ambiente) e rode `npm run deploy`.

Enquanto isso não for feito, `/agendar` no site publicado mostra "agenda indisponível" com o botão de WhatsApp.

## Segurança

- Consultas sempre com parâmetros (`?`), nunca concatenando texto do usuário no SQL.
- `.env` está no `.gitignore`; só o `.env.example` é versionado.
- CORS aceita apenas as origens listadas em `CORS_ORIGINS`.
- Limite de 10 gravações e 30 consultas por código a cada 15 minutos, por IP.
- Corpo da requisição limitado a 10 kB; tamanhos máximos validados em cada campo.
- As rotas públicas nunca devolvem telefone. Só o admin vê.
- O token de admin é comparado em tempo constante.

## Testes

- `npm test` em `server/`: 7 testes unitários (datas, fuso, montagem da agenda, validação). Não precisam de banco.
- Teste de ponta a ponta feito na implementação, contra a API e o MySQL reais (21 verificações, todas ok): listagem, validação, horário fora da grade, duas reservas simultâneas no mesmo horário, limite por telefone, cancelamento e liberação do horário, rotas de admin, bloqueio de data e CORS. Os dados de teste foram apagados no final.
- A página `/agendar` passou no lint e no build, mas **não foi conferida visualmente no navegador**.

## O que ficou de fora

- ~~Painel para a Marina~~: feito em `/admin` (`src/pages/admin/`), usando as rotas `/api/admin`. Ver `documentacao/12-painel-admin.md`. Continua sem aviso automático de agendamento novo.
- **Notificações automáticas** (WhatsApp, e-mail, lembrete 2h antes): exigem um provedor pago (API do WhatsApp Business ou similar).
- **Tela de cancelar/remarcar para a cliente**: a rota existe (`POST /appointments/:code/cancel`), falta a página.
- **Duração por procedimento**: todos os horários têm 1h30 fixa. Procedimentos com duração diferente pediriam uma grade por intervalo, não por horário de início.
- **Políticas a confirmar com a cliente**: "sem pagamento adiantado", "PIX, cartão ou dinheiro", "cancelamentos com 24h" e o "chá de boas-vindas" vieram do mockup.
