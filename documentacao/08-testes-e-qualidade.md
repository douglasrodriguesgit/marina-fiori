# 08 · Testes e qualidade de código

## Testes unitários com `node:test`

O Node 18+ tem um executor de testes nativo. O projeto usa ele em vez de Jest ou Vitest: zero dependências a mais.

```bash
cd server
npm test        # = node --test (encontra os arquivos na pasta test/)
```

Resultado atual (rodado em 27/11/2026):

```
✔ datas: soma de dias, dia da semana e validação
✔ nowInZone usa o fuso do atelier, não o do servidor
✔ horário passado ou dentro da antecedência mínima não fica livre
✔ horário agendado aparece como ocupado e sai da contagem de vagas
✔ dia sem grade e data bloqueada ficam fechados
✔ telefone: aceita máscara e DDI 55, recusa número incompleto
✔ parseBooking devolve os erros por campo
ℹ tests 7 · pass 7 · fail 0
```

### Anatomia de um teste

```js
// server/test/availability.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildAvailability } from "../src/services/availability.js";

// 2026-11-27 é uma sexta-feira.
const now = { date: "2026-11-27", minutes: 9 * 60 };   // "agora" fixo: 09:00
const slots = [
  { weekday: 5, time: "08:00" }, { weekday: 5, time: "09:30" },
  { weekday: 5, time: "11:00" }, { weekday: 5, time: "13:30" },
  { weekday: 6, time: "08:00" },
];
const build = (extra = {}) =>
  buildAvailability({ slots, blocked: [], booked: [], now, days: 3, minLeadMinutes: 120, ...extra });

test("horário passado ou dentro da antecedência mínima não fica livre", () => {
  const [today] = build();
  assert.deepEqual(
    today.slots.map((s) => s.status),
    ["past", "past", "free", "free"], // 08:00 passou; 09:30 está a 30 min; 11:00 está a exatos 120 min
  );
  assert.equal(today.free, 2);
});
```

O que observar:

- **"Agora" fixo:** o teste não usa o relógio real. Ele passa `now` como dado, então roda igual hoje, amanhã ou daqui a um ano.
- **Casos de borda:** 11:00 está a **exatamente** 120 minutos. O teste confirma que "exatamente o mínimo" conta como livre (a regra é `< minLeadMinutes`, não `<=`).
- **Função de fábrica `build(extra)`:** monta o cenário padrão e deixa cada teste mudar só o que importa (`build({ booked: [...] })`).
- **`assert/strict`:** `deepEqual` compara objetos e arrays por conteúdo, com tipos estritos.

### Por que dá para testar sem banco?

Porque a regra foi escrita como **função pura** (ver [06](06-regras-de-negocio-e-datas.md)). A parte que acessa o banco (`loadAvailability`) é fina e só repassa dados para a parte que calcula (`buildAvailability`). Essa separação é o que torna o teste simples e rápido (menos de 100 ms).

### O que os testes unitários não cobrem

As funções que dependem do MySQL (`createAppointment`, `cancelByCode`, o índice `slot_lock`) não têm teste automatizado no repositório. A documentação em `AGENTS/07-agendamento.md` registra que elas foram verificadas manualmente contra a API e o banco reais na implementação (21 verificações, incluindo duas reservas simultâneas no mesmo horário).

**Evolução possível:** testes de integração que sobem um MySQL de teste (no Docker), chamam a API com `fetch` e conferem as respostas. A separação `createApp()` / `listen()` já facilita isso.

## ESLint

**O que é:** um analisador que lê o código sem executá-lo e aponta erros e más práticas.

```bash
npm run lint    # na raiz: analisa src/ e server/
```

Configuração em `.eslintrc.cjs`:

```js
extends: [
  'eslint:recommended',             // regras básicas de JavaScript
  'plugin:react/recommended',       // boas práticas de React
  'plugin:react/jsx-runtime',       // não exige "import React" em cada arquivo
  'plugin:react-hooks/recommended', // regras dos hooks (ex.: dependências do useEffect)
],
overrides: [{ files: ['server/**/*.js'], env: { node: true, browser: false } }],
```

- O `override` diz que os arquivos de `server/` rodam no **Node** (conhecem `process`, não conhecem `window`), enquanto `src/` roda no **navegador**.
- O script usa `--max-warnings 0`: qualquer aviso já faz o lint falhar. Isso força o código a ficar limpo.
- A regra mais valiosa para estudar é `react-hooks/exhaustive-deps`: ela avisa quando um `useEffect` usa uma variável que não está na lista de dependências, um bug muito comum.

### Estado atual do lint

Rodado em 27/11/2026, o lint **falha com 1 erro**:

```
server/src/app.js
  27:3  error  Unused eslint-disable directive (no problems were reported from 'no-unused-vars')
```

O motivo: `app.js` tem um comentário `// eslint-disable-next-line no-unused-vars` acima do tratador de erros (por causa do parâmetro `next` não usado), mas a regra `no-unused-vars` está desligada no `.eslintrc.cjs`. Como o script usa `--report-unused-disable-directives`, o comentário que não desliga nada vira erro. A correção é apagar essa linha de comentário. É um bom exemplo de como as opções do lint interagem.

## Outras práticas de qualidade presentes no código

- **Comentários que explicam o porquê**, não o quê (ex.: "Sem 0/O e 1/I/L, para o código ser fácil de ditar pelo WhatsApp").
- **Nomes de erro estáveis** (`SLOT_TAKEN`, `TOO_MANY_APPOINTMENTS`): o front testa o código, não o texto da mensagem, então dá para mudar o texto sem quebrar nada.
- **Configuração centralizada** em `config.js` e conteúdo centralizado em `src/data/`.
- **Scripts idempotentes** (`db:setup` pode rodar quantas vezes quiser).
- **Versões fixas** de infraestrutura (`mysql:8.4`, `node >= 20`).
