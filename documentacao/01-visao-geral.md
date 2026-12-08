# 01 · Visão geral da arquitetura

## O que é o projeto

Um site institucional para uma nail designer (Marina Fiori, Campinas) com uma **agenda online**: a cliente escolhe dia, horário e procedimento, e a reserva fica gravada num banco de dados.

O projeto tem **três partes** que rodam separadas:

```
┌────────────────────────┐        HTTP/JSON        ┌────────────────────────┐        SQL        ┌──────────────┐
│  SITE (front-end)      │  ───────────────────▶   │  API (back-end)        │  ─────────────▶   │  MySQL 8     │
│  React + Vite          │   GET /api/availability │  Node + Express        │   pool mysql2     │  (Docker)    │
│  pasta: src/           │   POST /api/appointments│  pasta: server/        │                   │              │
│  porta 5173 (dev)      │  ◀───────────────────   │  porta 3333            │  ◀─────────────   │  porta 3307  │
└────────────────────────┘                         └────────────────────────┘                   └──────────────┘
          │
          │ links externos (sem API)
          ▼
  WhatsApp (wa.me) · Google Maps · Google Fonts
```

### Por que separar em front-end e back-end?

- O **site** só exibe informações e coleta escolhas. Ele roda no navegador da cliente, então **qualquer pessoa pode ver e alterar o código dele**. Por isso ele não pode ser a "fonte da verdade".
- A **API** é quem decide: ela confere se o horário existe, se está livre, se a data é válida e grava no banco. Mesmo que alguém burle a tela, a API recusa.
- O **banco** guarda os dados de forma permanente e garante, com um índice único, que dois agendamentos nunca ocupem o mesmo horário.

Essa ideia aparece escrita no próprio código, em `server/src/services/appointments.js`:

```js
/**
 * Cria um agendamento. Todas as regras são revalidadas aqui, no servidor:
 * a tela só mostra o que a API libera, mas não é fonte de verdade.
 */
```

## Estrutura de pastas

```
marina-fiori/
├── index.html              ← página única que o Vite usa como entrada
├── vite.config.js          ← configuração do Vite (plugins, base, proxy /api)
├── package.json            ← dependências e scripts do site
├── .env.example            ← modelo da variável VITE_API_URL
├── public/                 ← arquivos servidos como estão (favicon)
├── src/                    ← código do site
│   ├── main.jsx            ← ponto de entrada: monta o React no #root
│   ├── App.jsx             ← rotas (páginas)
│   ├── pages/              ← uma pasta/arquivo por página (Home, Sobre, Agendar…)
│   ├── Components/
│   │   ├── layout/         ← Header, Footer, Layout, botão flutuante do WhatsApp
│   │   ├── sections/       ← blocos maiores (carrossel, cards, faixas)
│   │   └── ui/             ← peças pequenas reutilizáveis (Button, Badge…)
│   ├── data/               ← conteúdo do site em JS (serviços, depoimentos, endereço)
│   ├── lib/                ← funções utilitárias (api, whatsapp, formatação)
│   ├── styles/             ← CSS global: reset, tokens, tipografia
│   └── Assets/             ← imagens e ícones
├── server/                 ← API de agendamento (projeto Node separado)
│   ├── package.json        ← dependências da API
│   ├── docker-compose.yml  ← MySQL local
│   ├── .env.example        ← modelo das variáveis da API
│   ├── database/           ← schema.sql (tabelas) e seed.sql (dados iniciais)
│   ├── scripts/db-setup.js ← cria tabelas e dados
│   ├── src/
│   │   ├── index.js        ← liga o servidor
│   │   ├── app.js          ← monta o Express (middlewares e rotas)
│   │   ├── config.js       ← lê o .env
│   │   ├── db.js           ← pool de conexões e transações
│   │   ├── routes/         ← public.js (site) e admin.js (Marina)
│   │   ├── services/       ← regras: availability.js e appointments.js
│   │   └── lib/            ← erros, datas/fuso, validação
│   └── test/               ← testes unitários
├── AGENTS/                 ← especificação do projeto
└── documentacao/           ← esta pasta
```

Repare que **`server/` tem seu próprio `package.json`**. São dois projetos Node independentes no mesmo repositório: um para o site, outro para a API. O script `dev:api` do `package.json` da raiz só atalha para ele:

```json
"dev:api": "npm --prefix server run dev"
```

## Organização em camadas na API

A API segue uma divisão simples em camadas, cada uma com uma responsabilidade:

| Camada | Arquivo | Responsabilidade |
|--------|---------|------------------|
| Entrada | `src/index.js` | Liga o servidor e encerra com elegância |
| Aplicação | `src/app.js` | Middlewares globais, montagem das rotas, erro 404 e erro geral |
| Rotas | `src/routes/*.js` | Recebem a requisição, chamam a regra, devolvem JSON |
| Serviços | `src/services/*.js` | Regras de negócio (montar agenda, criar e cancelar reserva) |
| Utilitários | `src/lib/*.js` | Validação, datas, classes de erro |
| Dados | `src/db.js` + `database/*.sql` | Conexão, transações e estrutura do banco |

Essa separação deixa cada parte testável sozinha. Por exemplo, `buildAvailability` (serviço) não acessa o banco, então dá para testá-la sem MySQL (ver [08-testes-e-qualidade.md](08-testes-e-qualidade.md)).

## O caminho de um agendamento, do clique ao banco

1. A cliente abre `/#/agendar`. A página `BookingPage.jsx` chama `api.getAvailability()` e `api.getServices()`.
2. Em desenvolvimento, o Vite recebe `/api/...` e repassa para `http://localhost:3333` (proxy).
3. O Express passa a requisição pelos middlewares (`helmet`, `cors`, `express.json`) e chega em `routes/public.js`.
4. A rota `GET /availability` chama `loadAvailability`, que faz três consultas no MySQL (grade semanal, datas bloqueadas, horários ocupados) e monta os próximos 30 dias.
5. A cliente escolhe data, horário e preenche nome/telefone. O site valida localmente (`validateBooking`) e envia `POST /api/appointments`.
6. A API valida de novo (`parseBooking`), confere as regras e abre uma **transação**: busca o serviço, confere a grade, cadastra/atualiza a cliente, confere o limite por telefone e insere o agendamento.
7. Se duas pessoas tentarem o mesmo horário ao mesmo tempo, o **índice único** do MySQL rejeita a segunda, e a API responde `409 SLOT_TAKEN`.
8. O site mostra o código da reserva e o botão "Avisar a Marina", que abre o WhatsApp com a mensagem pronta.

Cada passo está detalhado nos próximos arquivos.
