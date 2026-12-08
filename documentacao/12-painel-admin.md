# 12 · Painel da Marina (`/admin`)

O painel é a tela onde a Marina acompanha e organiza os agendamentos. Ele fica no mesmo projeto do site e usa as rotas `/api/admin` que já existiam na API: nenhuma linha do back-end precisou mudar.

## Como usar

1. Abra `http://localhost:5173/marina-fiori/#/admin` (no site publicado: `…/marina-fiori/#/admin`, depois que a API estiver hospedada).
2. Digite a **senha do painel**, que é o valor de `ADMIN_TOKEN` no `server/.env`.
3. A senha fica salva naquele aparelho. Use **Sair** em aparelhos compartilhados.

O que dá para fazer:

| Onde | Ação |
|------|------|
| Cartões do topo | Ver quantos atendimentos há hoje, quantos aguardam confirmação e quantos há nos próximos 7 dias. Clicar num cartão aplica o filtro correspondente |
| Filtros | Período (hoje, amanhã, 7 dias, 30 dias, últimos 7 dias) e situação (em aberto, aguardando, confirmados, atendidos, faltas, cancelados, todos) |
| Cada agendamento | Telefone da cliente com link para o WhatsApp (mensagem pronta), observações, código |
| Botões | **Confirmar** (aguardando), **Atendido** e **Faltou** (no dia ou depois), **Cancelar** (pede confirmação e libera o horário no site), **Desfazer** (volta atendido/falta para confirmado), **Reativar** (cancelado futuro) |
| Dias sem atendimento | Bloquear uma data (folga, feriado, férias) e liberar de novo |

## Arquivos

```
src/pages/admin/
├── AdminPage.jsx       ← sessão (token), barra superior, noindex
├── AdminLogin.jsx      ← tela de senha
├── Dashboard.jsx       ← resumo, filtros, lista agrupada por dia
├── AppointmentItem.jsx ← cartão de um agendamento e seus botões
├── BlockedDates.jsx    ← dias sem atendimento
└── Admin.module.css    ← estilos (celular primeiro)
```

Também mudaram:
- `src/App.jsx`: rota `admin`, carregada sob demanda e fora do `Layout`.
- `src/lib/api.js`: `request()` aceita `token` e trata respostas `204`; novo objeto `adminApi`.
- `src/lib/booking.js`: `todayInAtelier()` e `addDaysTo()`.

## Pontos para estudar

### 1. Carregamento sob demanda (`React.lazy`)

```jsx
// src/App.jsx
const AdminPage = lazy(() => import("./pages/admin/AdminPage"));

<Route path="admin" element={
  <Suspense fallback={<p className="container">Carregando o painel…</p>}>
    <AdminPage />
  </Suspense>
} />
```

O `import()` dinâmico faz o Vite gerar **arquivos separados** para o painel. No build:

```
assets/AdminPage-….js    20.9 kB   ← só baixado por quem abre /admin
assets/AdminPage-….css   10.6 kB
assets/index-….js       385   kB   ← o site das clientes
```

`Suspense` mostra o `fallback` enquanto o arquivo chega.

### 2. Rota fora do Layout

A rota `admin` está **fora** do `<Route element={<Layout />}>`. Por isso o painel não tem o menu, o rodapé nem o botão flutuante do WhatsApp do site: ele tem a própria barra superior.

### 3. Onde está a segurança (e onde não está)

O código do painel é público: qualquer pessoa pode abrir `/admin` ou ler o JavaScript. **Isso não é um problema**, porque o painel não contém dado nenhum. Os dados só chegam quando a API recebe o token certo:

```js
// src/lib/api.js
if (token) headers.Authorization = `Bearer ${token}`;
```

A API compara o token em tempo constante (ver [07](07-seguranca.md)) e responde `401` se estiver errado. Quando isso acontece com a sessão aberta (por exemplo, o token foi trocado no `.env`), o painel apaga o token salvo e volta para a tela de senha:

```js
const handleError = useCallback((err) => {
  if (err.status === 401 || err.status === 503) onUnauthorized();
  return err.message;
}, [onUnauthorized]);
```

**`localStorage`:** o token fica salvo no navegador (`mf-admin-token`) para a Marina não digitar toda vez. A contrapartida é que quem tiver acesso ao aparelho destravado acessa o painel. Por isso existe o botão **Sair**, e o aviso na tela de login.

> **Para pensar:** as rotas de admin não têm limite de tentativas. Com um token de 64 caracteres aleatórios (gerado como mostra o `.env.example`), adivinhar é inviável na prática. Com uma senha curta, não seria. Um `rateLimit` no router de admin seria uma camada a mais.

### 4. `noindex`: fora do Google

```js
function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove(); // ao sair do painel, a tag some
  }, []);
}
```

A página também não aparece em nenhum menu do site.

### 5. Uma busca só, filtros na tela

Em vez de chamar a API a cada clique de filtro, o painel busca **uma janela** (7 dias para trás e 30 para a frente) e filtra no navegador com `useMemo`:

```js
const inRange = useMemo(() => appointments.filter((a) => a.date >= from && a.date <= to), [appointments, from, to]);
const counts  = useMemo(() => Object.fromEntries(STATUS_FILTERS.map((f) => [f.id, inRange.filter((a) => f.match(a.status)).length])), [inRange]);
```

Vantagens: filtros instantâneos e contadores (o número em cada chip) sem requisições extras. Para uma agenda de uma pessoa só, são poucas dezenas de registros.

### 6. Atualizar a lista sem buscar tudo de novo

Depois de uma ação, a API devolve o agendamento atualizado e o painel troca só ele na lista:

```js
const updated = await adminApi.setStatus(token, appointment.id, status);
setAppointments((list) => list.map((a) => (a.id === updated.id ? updated : a)));
```

### 7. Resposta `204` sem corpo

`DELETE /api/admin/blocked-dates/:date` responde `204 No Content`. Como `response.json()` falha em corpo vazio, o `request()` trata esse caso antes:

```js
if (response.status === 204) return {}; // sucesso sem corpo (ex.: DELETE)
```

### 8. "Hoje" no fuso do atelier, também no navegador

```js
export const todayInAtelier = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
```

Mesmo se a Marina abrir o painel viajando, em outro fuso, "Hoje" é o dia em Campinas. É a mesma ideia do `nowInZone` da API (ver [06](06-regras-de-negocio-e-datas.md)).

## Como foi testado

Num Edge headless isolado, com dados de teste criados e apagados pelo próprio script:
- senha errada → "Senha incorreta"; senha certa → entra e salva o token;
- `<meta name="robots" content="noindex, nofollow">` presente; sem menu e rodapé do site;
- **Atendido** num atendimento de hoje → banco `done`;
- **Confirmar** → banco `confirmed`;
- **Cancelar** → banco `cancelled`;
- **Bloquear dia** → o dia aparece fechado em `/api/availability`; **liberar** → volta;
- **Sair** → token apagado e volta para a tela de senha;
- prints em 1280px e 390px.

## Evoluções possíveis

- Atualização automática a cada minuto ou ao voltar para a aba.
- Aviso de agendamento novo (e-mail é simples; WhatsApp automático exige a API paga do WhatsApp Business).
- Agenda em formato de calendário semanal.
- Logins separados para mais de uma profissional (aí valeria usuário e senha com sessões, em vez de um token único).
