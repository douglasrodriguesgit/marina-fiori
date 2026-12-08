# API de agendamento · Atelier Marina Fiori

Node + Express + MySQL. Documentação completa (arquitetura, banco, rotas, regras e deploy) em [`../AGENTS/07-agendamento.md`](../AGENTS/07-agendamento.md).

## Início rápido

```bash
npm install
cp .env.example .env   # troque as senhas e defina ADMIN_TOKEN
npm run db:up          # MySQL no Docker (porta 3307)
npm run db:setup       # tabelas + dados iniciais
npm run dev            # API em http://localhost:3333/api
```

Conferir: `curl http://localhost:3333/api/health` deve responder `{"status":"ok"}`.

## Scripts

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Sobe a API e reinicia a cada alteração |
| `npm start` | Sobe a API (produção) |
| `npm run db:up` / `db:down` | Liga / desliga o MySQL local |
| `npm run db:setup` | Aplica `database/schema.sql` e `database/seed.sql` (pode repetir) |
| `npm test` | Testes unitários |
