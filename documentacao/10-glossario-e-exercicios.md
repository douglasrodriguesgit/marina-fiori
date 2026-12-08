# 10 · Glossário e exercícios

## Glossário

| Termo | Significado |
|-------|-------------|
| **API** | Conjunto de endereços (rotas) que um programa oferece para outro conversar com ele. Aqui, a API recebe e devolve JSON |
| **REST** | Estilo de API que usa os métodos HTTP com significado: GET lê, POST cria, PATCH altera, DELETE remove |
| **JSON** | Formato de texto para trocar dados: `{ "nome": "Ana", "idade": 30 }` |
| **Endpoint / rota** | Um endereço da API, como `GET /api/availability` |
| **Status HTTP** | Número que resume o resultado: 2xx sucesso, 4xx erro de quem pediu, 5xx erro do servidor |
| **SPA** | *Single Page Application*: um único HTML, e o JavaScript troca o conteúdo sem recarregar |
| **Componente** | Função React que recebe props e devolve JSX |
| **Props** | Dados passados de um componente pai para um filho |
| **Estado (state)** | Dado guardado pelo componente que, ao mudar, redesenha a tela |
| **Hook** | Função do React que começa com `use` (`useState`, `useEffect`…) |
| **Build** | Processo que transforma o código-fonte nos arquivos otimizados que vão para o ar |
| **Bundler** | Ferramenta que junta muitos arquivos em poucos (o Vite usa Rollup no build) |
| **Proxy** | Intermediário que recebe uma requisição e repassa para outro destino |
| **CORS** | Regra do navegador que só deixa um site ler respostas de outra origem se ela permitir |
| **Origem** | Protocolo + domínio + porta (`http://localhost:5173`) |
| **Middleware** | Função que fica no meio do caminho da requisição no Express |
| **Variável de ambiente** | Configuração passada ao programa de fora do código (`.env`) |
| **Pool de conexões** | Conjunto de conexões de banco abertas e reutilizadas |
| **Transação** | Grupo de operações no banco que acontece por inteiro (commit) ou é desfeito (rollback) |
| **Índice único** | Regra do banco que impede dois registros com o mesmo valor numa coluna (ou combinação) |
| **Chave estrangeira** | Coluna que aponta para o id de outra tabela, com garantia de que ele existe |
| **Coluna gerada** | Coluna calculada automaticamente pelo banco a partir de outras |
| **Condição de corrida** | Bug em que duas operações simultâneas interferem uma na outra |
| **Idempotente** | Que pode ser executado várias vezes com o mesmo resultado |
| **Upsert** | Inserir se não existe, atualizar se existe |
| **SQL injection** | Ataque em que texto do usuário vira comando SQL |
| **Rate limit** | Limite de requisições por período |
| **Bearer token** | Senha longa enviada no cabeçalho `Authorization: Bearer …` |
| **Timing attack** | Ataque que descobre segredos medindo o tempo de resposta |
| **Função pura** | Função sem efeitos colaterais: mesma entrada, mesma saída |
| **UTC** | Horário universal de referência, sem fuso |
| **Container (Docker)** | Ambiente isolado e descartável que roda um programa com tudo de que ele precisa |
| **Volume (Docker)** | Pasta que guarda os dados do container mesmo depois de ele ser desligado |
| **Design token** | Valor de design (cor, espaçamento) guardado como variável reutilizável |
| **CSS Modules** | CSS em que cada classe recebe um nome único por arquivo |

## Exercícios práticos

Faça em ordem. Cada um mexe numa parte diferente e mostra como ela se liga às outras.

### Nível 1: explorar

1. **Suba o projeto** seguindo o [09](09-como-rodar-e-deploy.md). Abra `http://localhost:3333/api/availability` no navegador e compare o JSON com o que aparece em `/agendar`.
2. **Abra o DevTools** (F12) → aba *Network* → recarregue `/agendar`. Encontre as requisições `availability` e `services`. Observe que a URL é `localhost:5173/api/...` (o proxy) e veja os cabeçalhos da resposta (os do Helmet estão lá).
3. **Faça um agendamento** e confira no banco: `SELECT * FROM appointments;`. Repare na coluna `slot_lock`.
4. **Desligue a API** (Ctrl+C no terminal dela) e recarregue `/agendar`. Veja o plano B do WhatsApp aparecer.

### Nível 2: alterar configuração e dados

5. Mude `BOOKING_WINDOW_DAYS=7` no `server/.env`, reinicie a API e veja a agenda encolher. Volte para 30.
6. Bloqueie uma data usando a rota de admin:
   ```bash
   curl -X POST http://localhost:3333/api/admin/blocked-dates \
     -H "Authorization: Bearer SEU_TOKEN" -H "Content-Type: application/json" \
     -d '{"date":"2026-12-25","reason":"Natal"}'
   ```
   Confira que o dia aparece como "Fechado" na tela. Teste também sem o token e veja o 401.
7. Desative um horário direto no banco (`UPDATE time_slots SET active = 0 WHERE weekday = 1 AND start_time = '08:00';`) e veja ele sumir das segundas-feiras.

### Nível 3: provocar os erros de propósito

8. **Condição de corrida:** no console do navegador (em `/agendar`), dispare duas reservas **ao mesmo tempo** para um horário livre, com telefones diferentes:
   ```js
   const reservar = (phone) => fetch("/api/appointments", {
     method: "POST", headers: { "Content-Type": "application/json" },
     body: JSON.stringify({ name: "Teste", phone, serviceId: "fibra", date: "AAAA-MM-DD", time: "HH:MM" }),
   }).then((r) => r.json());
   Promise.all([reservar("19911111111"), reservar("19922222222")]).then(console.log);
   ```
   Troque data e horário por um livre. Uma reserva deve dar certo e a outra voltar `SLOT_TAKEN`. Se a URL der 404, confira na aba *Network* o caminho exato que o site usa para `/api`.
9. **Limite por telefone:** faça 3 agendamentos com o mesmo telefone. O terceiro deve voltar `TOO_MANY_APPOINTMENTS`.
10. **Rate limit:** dispare 11 POSTs seguidos e veja o 429.
11. **Validação:** envie um POST com `"date": "2026-02-30"` e `"phone": "123"` e observe o 422 com `fields`.

### Nível 4: escrever código

12. **Teste novo:** em `server/test/availability.test.js`, escreva um teste que confirme que `normalizePhone("5519998765432")` devolve `"19998765432"`. Rode `npm test`.
13. **Corrija o lint:** resolva o erro descrito em [08](08-testes-e-qualidade.md) e confirme que `npm run lint` passa.
14. **Corrija a fonte dos títulos:** `--font-display` aponta para Poppins, que não é carregada (ver [02](02-front-end-react-vite.md)). Escolha uma solução e aplique.
15. **Tela de cancelamento:** crie a rota `/cancelar` no React com um campo para o código. Use `GET /api/appointments/:code` para mostrar a reserva e `POST /api/appointments/:code/cancel` para cancelar. `getAppointment` já existe em `src/lib/api.js`; adicione `cancelAppointment` e trate `CHANGE_WINDOW_CLOSED`. Dica: a página `/remarcar` (ver [11](11-remarcacao.md)) já faz a busca pelo código e mostra o campo `canChange`; dá para seguir o mesmo modelo.
16. **Desafio:** um painel simples para a Marina (`/admin`) que pede o token, guarda em memória e lista os agendamentos da semana com botões para confirmar ou marcar falta (`PATCH /api/admin/appointments/:id`).

## Perguntas para se testar

1. Por que a API valida os dados se o front já valida?
2. O que aconteceria sem o índice `uq_appointments_slot` se duas clientes confirmassem o mesmo horário ao mesmo tempo?
3. Por que `slot_lock` usa `NULL` para cancelados, e não `0`?
4. Por que o preço é guardado em centavos?
5. Por que o site usa `HashRouter` e não `BrowserRouter`?
6. O CORS impede alguém de chamar a API pelo `curl`? Por quê?
7. Por que `nowInZone` existe, em vez de usar `new Date()` direto?
8. Para que serve a função de limpeza do `useEffect` em `BookingPage.jsx`?
9. Por que a função `buildAvailability` recebe o "agora" como parâmetro?
10. O que o `asyncHandler` resolve no Express 4?

<details>
<summary>Respostas curtas</summary>

1. O código do front roda no navegador e pode ser alterado; só a API é confiável.
2. As duas leituras veriam o horário livre e as duas gravariam: horário duplicado.
3. Em índice único, `NULL` nunca colide com outro `NULL`; `0` colidiria e impediria cancelar duas vezes o mesmo horário.
4. Para evitar erros de arredondamento de números decimais.
5. O GitHub Pages não redireciona URLs desconhecidas para o `index.html`; com `#`, o servidor sempre entrega o `index.html`.
6. Não. CORS é aplicado pelo navegador; por isso existem validação, rate limit e token.
7. O servidor pode estar em outro fuso (UTC); "hoje" precisa ser o dia em Campinas.
8. Cancelar as requisições se a página for desmontada antes de elas responderem.
9. Para ser uma função pura e testável, que não depende do relógio real.
10. Encaminha erros de funções `async` para o tratador de erros, em vez de deixar a requisição pendurada.

</details>
