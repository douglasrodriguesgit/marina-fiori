# 09 · Como rodar e como publicar

## Pré-requisitos

- **Node.js 20 ou mais novo** (`node -v` para conferir)
- **Docker Desktop** aberto (para o MySQL local)
- **Git**

## Primeira vez

```bash
# 1. Dependências do site (na raiz do projeto)
npm install

# 2. API e banco
cd server
npm install
cp .env.example .env        # depois abra o .env e troque as senhas; defina ADMIN_TOKEN
npm run db:up               # liga o MySQL no Docker (porta 3307)
npm run db:setup            # cria as tabelas e os dados iniciais
cd ..
```

Para gerar o `ADMIN_TOKEN`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## No dia a dia: dois terminais na raiz

```bash
# Terminal 1: API
npm run dev:api             # http://localhost:3333/api  (reinicia ao salvar)

# Terminal 2: site
npm run dev                 # http://localhost:5173/marina-fiori/
```

Conferir se a API está no ar:

```bash
curl http://localhost:3333/api/health
# {"status":"ok"}
```

Se o terminal da API mostrar `MySQL indisponível (ECONNREFUSED)`, o Docker não está rodando ou o container está desligado: rode `npm run db:up` dentro de `server/`.

## Tabela de comandos

| Onde | Comando | O que faz |
|------|---------|-----------|
| raiz | `npm run dev` | Site em modo desenvolvimento |
| raiz | `npm run dev:api` | API em modo desenvolvimento |
| raiz | `npm run build` | Gera o site final em `dist/` |
| raiz | `npm run preview` | Serve o `dist/` localmente |
| raiz | `npm run lint` | Confere o padrão de código |
| raiz | `npm run deploy` | Build + publica no GitHub Pages |
| server | `npm run db:up` / `db:down` | Liga / desliga o MySQL |
| server | `npm run db:setup` | Cria tabelas e dados (pode repetir) |
| server | `npm test` | Testes unitários |
| server | `npm start` | API em modo produção |

## Explorando o banco

Com o container ligado, dá para abrir o MySQL pelo terminal:

```bash
docker exec -it marina-fiori-mysql mysql -u marina -p marina_fiori
```

Algumas consultas para estudar:

```sql
SELECT * FROM services;
SELECT weekday, start_time FROM time_slots ORDER BY weekday, start_time;
SELECT code, appt_date, start_time, status, slot_lock FROM appointments ORDER BY appt_date;
```

Ou use um cliente visual (DBeaver, MySQL Workbench, extensão do VS Code) apontando para `127.0.0.1:3307`.

## Publicando o site: GitHub Pages

```json
// package.json
"homepage": "https://douglasrodriguesgit.github.io/marina-fiori",
"predeploy": "npm run build",
"deploy": "gh-pages -d dist"
```

- `npm run deploy` roda primeiro o `predeploy` (o npm executa automaticamente scripts com prefixo `pre`), que gera o `dist/`.
- O pacote `gh-pages` envia o conteúdo de `dist/` para o branch `gh-pages` do repositório, que o GitHub serve como site.
- O `base: "/marina-fiori"` do `vite.config.js` precisa bater com o nome do repositório, porque o site fica numa subpasta.
- O `HashRouter` resolve as rotas num servidor estático (ver [02](02-front-end-react-vite.md)).

## Publicando a API

O GitHub Pages **só serve arquivos estáticos**: não roda Node nem MySQL. A API precisa de outra hospedagem.

1. **Hospedar a pasta `server/`** num serviço com Node (Render, Railway, Fly.io ou uma VPS) e contratar um **MySQL 8 gerenciado**.
2. **Configurar as variáveis** do `.env` no painel do serviço (não suba o arquivo `.env`). Em `CORS_ORIGINS`, coloque `https://douglasrodriguesgit.github.io`.
3. **Criar as tabelas** rodando `npm run db:setup` uma vez contra o banco de produção.
4. **Apontar o site para a API:** crie um `.env.production` na raiz com
   ```env
   VITE_API_URL=https://endereco-da-sua-api/api
   ```
   e rode `npm run deploy`. O Vite embute esse valor no build.

Enquanto a API não estiver publicada, a página `/agendar` do site publicado mostra "agenda indisponível" com o botão de WhatsApp, e o resto do site funciona normalmente.

### Como as partes se ligam em produção

```
 navegador da cliente
        │
        ├──▶ https://douglasrodriguesgit.github.io/marina-fiori/   (GitHub Pages: HTML, JS, CSS, imagens)
        │
        └──▶ https://sua-api.com/api/...                          (Render/Railway: Node + Express)
                                  │
                                  └──▶ MySQL gerenciado
```

## Estado atual dos botões de agendamento

- A maioria das páginas leva para `/agendar` (agenda online).
- A **Home** foi revertida em 27/11/2026 para a versão do último commit e, nela, o botão "Faça seu agendamento" abre o **WhatsApp**.
- O botão flutuante do WhatsApp e os links de dúvida continuam indo para o WhatsApp.
