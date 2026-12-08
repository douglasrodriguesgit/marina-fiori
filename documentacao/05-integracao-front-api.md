# 05 · Integração: como o site conversa com a API

Este é o coração da integração. O site (React, no navegador) e a API (Express, no servidor) trocam **JSON por HTTP**.

## 1. Para onde o site manda as requisições

```js
// src/lib/api.js
const BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
```

| Ambiente | `VITE_API_URL` | Requisições vão para |
|----------|----------------|----------------------|
| Desenvolvimento | vazio | `/api/...` → o **proxy do Vite** repassa para `http://localhost:3333/api/...` |
| Produção | `https://endereco-da-api.com/api` | direto para a API hospedada |

### O proxy do Vite (desenvolvimento)

```js
// vite.config.js
server: {
  proxy: { "/api": "http://localhost:3333" },
},
```

O site roda em `localhost:5173` e a API em `localhost:3333`. Para o navegador, são **origens diferentes** (portas diferentes contam). Com o proxy, o navegador acha que está falando com o próprio Vite (`localhost:5173/api/...`) e o Vite repassa por trás. Vantagens:
- o código do front usa sempre um caminho relativo (`/api`), sem endereço fixo;
- em desenvolvimento não há problema de CORS.

```
Navegador ──GET /api/availability──▶ Vite :5173 ──repassa──▶ Express :3333
          ◀────────── JSON ───────────          ◀──────────
```

### Em produção: CORS

No GitHub Pages não há proxy. O site (`douglasrodriguesgit.github.io`) chama a API em outro domínio. O navegador, por segurança, só deixa a resposta chegar ao JavaScript se a API disser que aquela origem é permitida. Isso é o **CORS**, configurado na API:

```js
// server/src/app.js
app.use(cors({ origin: config.corsOrigins, methods: ["GET", "POST", "PATCH", "DELETE"] }));
```

```env
# server/.env
CORS_ORIGINS=http://localhost:5173,https://douglasrodriguesgit.github.io
```

> Atenção: a origem é só protocolo + domínio + porta, **sem caminho e sem barra no final**. `https://douglasrodriguesgit.github.io/marina-fiori` não funcionaria; por isso `config.js` remove a barra final.

## 2. O cliente HTTP: `src/lib/api.js`

Em vez de espalhar `fetch` pelas páginas, um único arquivo concentra a comunicação:

```js
async function request(path, { method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      signal,                                                   // permite cancelar
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;                   // cancelado de propósito
    throw new ApiError();                                       // sem rede / API fora do ar
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new ApiError({ status: response.status, code: "HTTP_ERROR", ...(data?.error || {}) });
  }
  return data;
}

export const api = {
  getAvailability: (signal) => request("/availability", { signal }),
  getServices: (signal) => request("/services", { signal }).then((d) => d.services),
  createAppointment: (payload) => request("/appointments", { method: "POST", body: payload }).then((d) => d.appointment),
};
```

Pontos para estudar:

- **`fetch` não lança erro em 404 ou 500.** Ele só lança se não conseguir conectar. Por isso o código confere `response.ok` (status 200 a 299) manualmente.
- **`ApiError` espelha o formato de erro da API.** Como toda resposta de erro da API é `{ error: { code, message, fields } }` (ver [03](03-back-end-node-express.md)), o front espalha esses campos no `ApiError`. A página então testa `err.code === "SLOT_TAKEN"` e mostra `err.message` e `err.fields`.
- **Mensagem padrão para falha de rede:** "Não foi possível falar com a agenda. Tente novamente."
- **`AbortController` / `signal`:** permite cancelar uma requisição em andamento (explicado abaixo).

## 3. O contrato: o que cada rota recebe e devolve

### `GET /api/services`

```json
{ "services": [
  { "id": "gel",   "name": "Extensão de Unha", "priceCents": 9000,  "durationMin": 90 },
  { "id": "fibra", "name": "Fibra de Vidro",   "priceCents": 12000, "durationMin": 90 }
] }
```

Repare na **tradução de nomes**: no banco é `slug`, `price_cents` (padrão SQL, *snake_case*); na API é `id`, `priceCents` (padrão JavaScript, *camelCase*). A rota faz esse mapeamento.

### `GET /api/availability`

```json
{
  "today": "2026-11-27",
  "timezone": "America/Sao_Paulo",
  "cancelMinHours": 24,
  "days": [
    {
      "date": "2026-11-27", "weekday": 5, "open": true, "free": 2,
      "slots": [
        { "time": "08:00", "period": "manha", "status": "past" },
        { "time": "09:30", "period": "manha", "status": "booked" },
        { "time": "11:00", "period": "manha", "status": "free" }
      ]
    },
    { "date": "2026-11-28", "weekday": 6, "open": false, "free": 0, "slots": [] }
  ]
}
```

A API já entrega tudo **pronto para desenhar**: o front não precisa calcular se um horário passou ou se o dia está lotado. A rota envia `Cache-Control: no-store` para o navegador nunca mostrar uma agenda velha.

### `POST /api/appointments`

Envia:

```json
{ "name": "Carolina Mendonça", "phone": "(19) 99876-5432", "serviceId": "fibra",
  "date": "2026-11-28", "time": "08:00", "notes": "" }
```

Recebe (201):

```json
{ "appointment": {
  "code": "K7M2XQ9P", "status": "pending", "date": "2026-11-28", "time": "08:00", "durationMin": 90,
  "service": { "id": "fibra", "name": "Fibra de Vidro", "priceCents": 12000 },
  "customer": { "name": "Carolina Mendonça" }
} }
```

O telefone não volta na resposta pública.

## 4. A página de agendamento: `src/pages/BookingPage.jsx`

### Estado da página

```js
const [load, setLoad] = useState("loading");   // loading | ready | error
const [days, setDays] = useState([]);          // agenda vinda da API
const [services, setServices] = useState([]);  // procedimentos vindos da API
const [page, setPage] = useState(0);           // paginação dos dias (6 por vez)
const [date, setDate] = useState("");          // dia escolhido
const [time, setTime] = useState("");          // horário escolhido
const [form, setForm] = useState(EMPTY_FORM);  // nome, telefone, serviço, observações
const [errors, setErrors] = useState({});      // erros por campo
const [submitError, setSubmitError] = useState("");
const [submitting, setSubmitting] = useState(false);
const [booked, setBooked] = useState(null);    // reserva confirmada
```

`load` é uma pequena **máquina de estados**: a tela mostra "Carregando…", a mensagem de agenda indisponível (com botão de WhatsApp) ou o formulário.

### Carga inicial em paralelo, com cancelamento

```js
useEffect(() => {
  const controller = new AbortController();
  Promise.all([refreshAvailability(controller.signal), api.getServices(controller.signal)])
    .then(([loadedDays, loadedServices]) => {
      setServices(loadedServices);
      const preferred =
        loadedServices.find((s) => s.id === requestedService) ||  // ?servico=fibra na URL
        loadedServices.find((s) => s.id === "fibra") ||           // especialidade da casa
        loadedServices[0];
      setForm((f) => ({ ...f, serviceId: preferred?.id || "" }));
      const firstFree = loadedDays.findIndex((d) => d.free > 0);  // já abre no 1º dia com vaga
      if (firstFree >= 0) {
        setDate(loadedDays[firstFree].date);
        setPage(Math.floor(firstFree / DAYS_PER_PAGE));
      }
      setLoad("ready");
    })
    .catch((err) => { if (err.name !== "AbortError") setLoad("error"); });
  return () => controller.abort();   // limpeza: saiu da página antes de terminar? cancela.
}, [refreshAvailability, requestedService]);
```

- **`Promise.all`** faz as duas requisições ao mesmo tempo em vez de uma depois da outra.
- **A função de limpeza** (o `return` do `useEffect`) cancela as requisições se a cliente sair da página antes de responderem. Sem isso, o React tentaria atualizar o estado de um componente que já não existe. Em desenvolvimento, o `StrictMode` monta, desmonta e monta de novo o componente: saem duas requisições, mas a primeira é cancelada pela limpeza e só a segunda atualiza a tela.
- **Atualização funcional** `setForm((f) => ({ ...f, serviceId }))`: usa o valor anterior em vez de uma cópia possivelmente desatualizada.

### Validação em duas camadas

```js
// src/lib/booking.js
/** Mesmas regras de server/src/lib/validate.js; a API valida de novo. */
export function validateBooking({ name, phone, serviceId, date, time }) { … }
```

| Camada | Para quê |
|--------|----------|
| Front (`validateBooking`) | Experiência: mostra o erro na hora, sem esperar a rede |
| API (`parseBooking`) | Segurança: o front pode ser burlado; a API é quem decide |

A máscara do telefone (`maskPhone`) roda a cada tecla e formata como `(19) 99876-5432`; a API remove tudo que não é dígito antes de gravar.

### Envio e tratamento de erro

```js
const handleSubmit = async (event) => {
  event.preventDefault();                      // não recarregar a página
  if (submitting) return;                      // evita clique duplo
  const found = validateBooking({ ...form, date, time });
  setErrors(found);
  if (Object.keys(found).length > 0) return;

  setSubmitting(true);
  try {
    const appointment = await api.createAppointment({ ...form, date, time });
    setBooked(appointment);                    // mostra a tela de sucesso
    refreshAvailability().catch(() => {});     // atualiza a grade (o horário agora está ocupado)
  } catch (err) {
    setErrors(err.fields || {});               // erros por campo vindos da API
    setSubmitError(err.message);               // mensagem geral
    // Horário tomado por outra pessoa: atualiza a grade e pede nova escolha.
    if (err.code === "SLOT_TAKEN" || err.code === "SLOT_UNAVAILABLE") {
      setTime("");
      refreshAvailability().catch(() => {});
    }
  } finally {
    setSubmitting(false);
  }
};
```

O caso `SLOT_TAKEN` fecha o ciclo com o índice único do banco (ver [04](04-banco-de-dados-mysql.md)): o banco recusa, a API responde 409 com um código, e o front recarrega a grade e pede outro horário.

### Depois de reservar: volta ao WhatsApp

A tela de sucesso mostra o código e um botão que abre o WhatsApp com a mensagem pronta:

```js
buildWhatsAppUrl(
  `Olá, Marina! Reservei pelo site: ${booked.service.name}, ${formatDate(booked.date)} às ${booked.time}. Código ${booked.code}.`,
)
```

É uma integração simples e gratuita: não há envio automático de mensagem (isso exigiria a API paga do WhatsApp Business), mas a Marina recebe tudo que precisa para confirmar.

## 5. Plano B: se a API estiver fora do ar

Se qualquer requisição inicial falhar, `load` vira `"error"` e a página mostra:

> **A agenda online está indisponível no momento.** Você pode agendar direto com a Marina pelo WhatsApp. [Agendar pelo WhatsApp]

Isso é importante porque o site no GitHub Pages pode estar no ar sem a API estar hospedada. A cliente nunca fica sem caminho para agendar.

## 6. Formatação: o que fica no front

A API trafega dados "crus" e o front formata para a cliente (`src/lib/booking.js`):

| Dado da API | Função | Na tela |
|-------------|--------|---------|
| `"2026-11-28"` | `formatDate` | `Sáb, 28 Nov` |
| `12000` | `formatCents` | `R$ 120` |
| `90` | `formatDuration` | `1h30` |
| `"manha"` | `PERIODS` | `Manhã` |

`formatCents` usa `toLocaleString("pt-BR", { style: "currency", currency: "BRL" })`, a API nativa de internacionalização do JavaScript.

## Resumo do fluxo completo

```
BookingPage                api.js              Vite proxy        Express              MySQL
    │  getAvailability()     │                     │                │                   │
    ├───────────────────────▶│ fetch /api/avail.   │                │                   │
    │                        ├────────────────────▶│ :3333          │                   │
    │                        │                     ├───────────────▶│ loadAvailability  │
    │                        │                     │                ├──────────────────▶│ 3 SELECTs
    │                        │                     │                │◀──────────────────┤
    │                        │◀────────────── JSON (days) ──────────┤ buildAvailability │
    │◀── days ───────────────┤                     │                │                   │
    │                                                                                    │
    │  (cliente escolhe e confirma)                                                      │
    │  createAppointment()   │ POST /api/appointments               │                   │
    ├───────────────────────▶├─────────────────────────────────────▶│ parseBooking      │
    │                        │                                      │ withTransaction ─▶│ BEGIN…COMMIT
    │                        │◀───────── 201 { appointment } ───────┤  ou 409 SLOT_TAKEN│
    │◀── reserva / erro ─────┤                                      │                   │
    │  botão "Avisar a Marina" → wa.me                                                   │
```
