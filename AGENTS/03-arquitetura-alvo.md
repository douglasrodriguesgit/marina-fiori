# 03: Arquitetura alvo

## Princípios

- **Mesma stack** (Vite + React 18 + CSS Modules + React Router). Nenhuma troca de framework.
- **Tokens primeiro**: nenhum hex, px de fonte ou sombra solto em CSS de componente; tudo via `var(--…)`.
- **Conteúdo em dados**: serviços, depoimentos, fotos, horários e contato ficam em `src/data/`. Os componentes só renderizam.
- **Componentes de UI pequenos e reutilizáveis** em `src/components/ui/`; seções de página em `src/components/sections/`; páginas em `src/pages/`.
- **Pastas em minúsculas** (`components`, `assets`). Hoje são `Components`/`Assets`: renomear com `git mv` em dois passos por causa do Windows, que não diferencia maiúsculas.

## Árvore proposta

```
index.html                       # fontes, meta OG, favicon corrigido
src/
├── main.jsx
├── App.jsx                      # HashRouter + <Layout/> + rotas
├── styles/
│   ├── tokens.css               # 02-design-tokens.md
│   ├── reset.css                # reset moderno (box-sizing, img, button, focus-visible)
│   ├── typography.css           # .display, .headline, .eyebrow...
│   └── global.css               # body, .container, .section, .sr-only; importa os três acima
├── data/
│   ├── site.js                  # nome, slogan, WhatsApp, redes, endereço, horários
│   ├── services.js              # serviços, preços, duração, badge, comparativo
│   ├── portfolio.js             # fotos + categoria + título + tags
│   ├── testimonials.js          # depoimentos
│   ├── faq.js                   # perguntas frequentes
│   └── highlights.js            # números e diferenciais (só confirmados)
├── lib/
│   ├── whatsapp.js              # buildWhatsAppUrl(message), buildBookingMessage(data)
│   └── useDocumentMeta.js       # substitui Head.jsx (title, description, og:*)
├── assets/
│   ├── brand/                   # logo, favicon
│   ├── icons/                   # só o que não vier do lucide-react (redes sociais)
│   └── images/
│       ├── hero/  about/  portfolio/  testimonials/  atelier/
├── components/
│   ├── layout/
│   │   ├── Layout.jsx           # Header + <main> + Footer + ScrollToTop + WhatsAppFab
│   │   ├── Header.jsx/.module.css
│   │   ├── MobileMenu.jsx/.module.css
│   │   ├── Footer.jsx/.module.css
│   │   └── ScrollToTop.jsx      # rola ao topo na troca de rota
│   ├── ui/
│   │   ├── Button.jsx           # variant: primary | secondary | ghost | light ; as: 'a' | Link | button ; icon
│   │   ├── Badge.jsx            # variant: neutral | primary | rose | gold ; dot?
│   │   ├── Chip.jsx             # filtro (aria-pressed)
│   │   ├── Card.jsx             # variant: elevated | recessed
│   │   ├── FeatureItem.jsx      # ícone em quadrado + título + texto (usado em 4 páginas)
│   │   ├── Stat.jsx             # número Bodoni + rótulo eyebrow
│   │   ├── SectionHeader.jsx    # eyebrow + título (com <em>) + lead ; align: left | center
│   │   ├── ArchImage.jsx        # imagem com --radius-arch + moldura
│   │   ├── StarRating.jsx
│   │   ├── Accordion.jsx        # <details>/<summary> estilizado (FAQ)
│   │   ├── IconButton.jsx       # setas circulares (aria-label obrigatório)
│   │   └── Field.jsx            # label + input/select + ícone + erro
│   └── sections/
│       ├── PageHero.jsx         # cabeçalho padrão das páginas internas
│       ├── StatsBand.jsx
│       ├── CtaBanner.jsx        # variant: light | dark | card ; usado em todas as páginas
│       ├── TestimonialCard.jsx
│       ├── ServiceCard.jsx
│       ├── ComparisonTable.jsx
│       ├── PortfolioCarousel.jsx
│       └── ImageTiles.jsx       # mosaico de fotos com legenda
└── pages/
    ├── HomePage.jsx
    ├── AboutPage.jsx
    ├── PortfolioPage.jsx
    ├── TestimonialsPage.jsx
    ├── PricingPage.jsx
    ├── BookingPage.jsx
    └── NotFoundPage.jsx
```

## Rotas

| Rota nova | Página | Menu | Observação |
|-----------|--------|------|------------|
| `/` | HomePage | Início | |
| `/sobre` | AboutPage | Me conheça | |
| `/portfolio` | PortfolioPage | Portfólio | |
| `/depoimentos` | TestimonialsPage | Depoimentos | |
| `/precos` | PricingPage | Preços | |
| `/agendar` | BookingPage | botão "Agendar horário" | sai da lista e vira CTA destacado no header |
| `*` | NotFoundPage | | |

**Redirecionamentos de compatibilidade** (links antigos compartilhados no Instagram/WhatsApp):
`/meconheca → /sobre`, `/preco → /precos`, `/whatsapp → /agendar`, via `<Navigate replace />`.

Ordem do menu (igual aos mockups): Início · Me conheça · Portfólio · Depoimentos · Preços · **[Agendar horário]**.

## Modelos de dados

```js
// data/site.js
export const site = {
  name: "Marina Fiori",
  tagline: "Atelier & Nail Art",
  whatsapp: "5519988006300",        // só dígitos; formatar na UI
  instagram: "",                    // PENDENTE
  tiktok: "",                       // PENDENTE
  address: { street: "Rua Professor Flávio Wusterberg, 1086", district: "", city: "Campinas", state: "SP", zip: "" },
  mapsUrl: "",                      // link "Como chegar" (Google Maps); sem API key
  hours: [
    { label: "Segunda a Sexta", value: "08:00 às 18:00" },
    { label: "Sábado e Domingo", value: "08:00 às 12:00" },
    { label: "Feriados", value: "Fechado" },
  ],
};

// data/services.js
export const services = [
  {
    id: "gel",
    name: "Extensão de Unha",
    badge: { label: "Gel clássico", variant: "neutral" },
    duration: "",                 // PENDENTE (mockup: ~2h00)
    price: 90,
    description: "As unhas de gel estão em alta…",
    featured: false,
    comparison: { durability: "", profile: "", maintenance: "" }, // PENDENTE
  },
  // fibra (featured: true, badge "Mais pedido"), blindagem
];

// data/testimonials.js
export const testimonials = [
  { id: "daniela", name: "Daniela", service: "", since: "", rating: 5,
    quote: "Sem comentários para o trabalho da Marina, excelente profissional! Ambiente muito acolhedor.",
    photo: daniela },
  // … 9 no total
];

// data/portfolio.js
export const categories = [{ id: "all", label: "Todos os trabalhos" }, /* fibra, gel, nail-art: PENDENTE */];
export const portfolio = [
  { id: "p1", src: p1, alt: "Unhas em fibra de vidro, tom nude, formato amendoado", category: "fibra",
    title: "", tags: [] },
];
```

Os campos marcados `PENDENTE` são preenchidos com a cliente. Enquanto estiverem vazios, o componente **omite** o elemento (badge, duração, tag), sem placeholder visível.

## Utilitário de WhatsApp

```js
// lib/whatsapp.js
import { site } from "../data/site";
export const buildWhatsAppUrl = (text = "") =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const buildBookingMessage = ({ name, service, date, period, notes }) =>
  [`Olá, Marina! Gostaria de agendar um horário.`,
   `Nome: ${name}`, `Procedimento: ${service}`,
   date && `Data de preferência: ${date}`, period && `Período: ${period}`,
   notes && `Observações: ${notes}`].filter(Boolean).join("\n");
```

Todo CTA de agendamento usa esse utilitário; nenhuma URL `wa.me` fica escrita direto no JSX.

## Dependências

| Ação | Pacote |
|------|--------|
| Adicionar | `lucide-react` |
| Manter | `react`, `react-dom`, `react-router-dom`, `swiper` (carrossel do portfólio), `vite-plugin-svgr` |
| Remover | `bootstrap`, `react-bootstrap`, `@react-google-maps/api`, `prop-types` (opcional) |

## Imagens

- Converter os SVGs com raster embutido (`intro.svg`, `introduction.svg`, `marina-fiori.svg`) para **WebP/AVIF** com largura máxima de 1600px. Meta: menos de 250 KB por imagem de destaque.
- Usar `<img loading="lazy" decoding="async" width height>` fora da primeira dobra. No hero, usar `fetchpriority="high"`.
- `alt` descritivo em todas as fotos (hoje todas dizem "unhas pintadas").
- As fotos de ambiente e detalhe dos mockups (atelier, mãos sobre tecido) são **referência gerada**. Usar fotos reais da cliente; se faltarem, a seção que depende delas fica de fora (ver pendências).

## Acessibilidade (requisitos mínimos)

- Contraste AA em todo texto (os tokens já foram escolhidos para isso; `--color-gold` nunca em texto).
- `:focus-visible` com anel `0 0 0 3px rgba(83,95,79,.35)`.
- Menu mobile com `<button aria-expanded aria-controls>`, fechando com Esc, ao clicar num link e ao trocar de rota.
- Carrosséis com botões rotulados (`aria-label="Próximo"`), contador `aria-live="polite"` e navegação por teclado.
- Chips de filtro com `aria-pressed`.
- Formulário com `<label>` real, `inputmode="tel"` e erros ligados por `aria-describedby`.
- Respeitar `prefers-reduced-motion`.
