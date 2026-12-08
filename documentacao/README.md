# Documentação de estudo · Marina Fiori

Esta pasta explica **quais tecnologias o projeto usa** e **como as partes foram integradas**. Ela foi escrita para estudo: cada arquivo pega um tema, mostra o trecho de código real do projeto e explica o porquê da escolha.

> A pasta `AGENTS/` tem a especificação do projeto (design, páginas, plano de migração). Esta pasta (`documentacao/`) é o material didático sobre como tudo funciona.

## Ordem sugerida de leitura

| # | Arquivo | O que você vai aprender |
|---|---------|-------------------------|
| 1 | [01-visao-geral.md](01-visao-geral.md) | O desenho do sistema inteiro: site, API e banco, e como conversam |
| 2 | [02-front-end-react-vite.md](02-front-end-react-vite.md) | React, Vite, React Router, CSS Modules, design tokens, Swiper, ícones |
| 3 | [03-back-end-node-express.md](03-back-end-node-express.md) | Node.js, Express, middlewares, rotas, tratamento de erros, `.env` |
| 4 | [04-banco-de-dados-mysql.md](04-banco-de-dados-mysql.md) | MySQL no Docker, tabelas, índice único contra horário duplicado, transações |
| 5 | [05-integracao-front-api.md](05-integracao-front-api.md) | Como o site chama a API: proxy do Vite, `fetch`, erros, fluxo do agendamento |
| 6 | [06-regras-de-negocio-e-datas.md](06-regras-de-negocio-e-datas.md) | Regras da agenda e o problema do fuso horário |
| 7 | [07-seguranca.md](07-seguranca.md) | SQL injection, CORS, rate limit, Helmet, token de admin, segredos |
| 8 | [08-testes-e-qualidade.md](08-testes-e-qualidade.md) | Testes com `node:test`, função pura, ESLint |
| 9 | [09-como-rodar-e-deploy.md](09-como-rodar-e-deploy.md) | Rodar local, publicar o site no GitHub Pages e a API num servidor |
| 10 | [10-glossario-e-exercicios.md](10-glossario-e-exercicios.md) | Glossário dos termos e exercícios práticos para fixar |
| 11 | [11-remarcacao.md](11-remarcacao.md) | Como a remarcação foi feita: rota nova, regras compartilhadas, página `/remarcar` e testes |
| 12 | [12-painel-admin.md](12-painel-admin.md) | O painel da Marina em `/admin`: como usar, `React.lazy`, onde está a segurança, filtros |

## Resumo das tecnologias

**Front-end (site)**
- **React 18**: biblioteca de interface baseada em componentes
- **Vite 5**: servidor de desenvolvimento e empacotador (build)
- **React Router 6**: navegação entre páginas sem recarregar (`HashRouter`)
- **CSS Modules + variáveis CSS (design tokens)**: estilo isolado por componente
- **Swiper**: carrosséis do portfólio e dos depoimentos
- **lucide-react**: ícones em SVG
- **ESLint**: padrão de código

**Back-end (API de agendamento, pasta `server/`)**
- **Node.js 20+** com ES Modules
- **Express 4**: servidor HTTP e rotas
- **mysql2**: driver do MySQL com Promises e pool de conexões
- **helmet**, **cors**, **express-rate-limit**: segurança
- **dotenv**: configuração por variáveis de ambiente
- **node:test**: testes nativos do Node, sem biblioteca extra

**Banco e infraestrutura**
- **MySQL 8.4** rodando em **Docker** (via `docker-compose.yml`)
- **GitHub Pages** para o site (pacote `gh-pages`)

**Integrações externas**
- **WhatsApp** via links `wa.me` (sem API paga)
- **Google Maps** via link de busca e **Google Fonts** para as fontes
