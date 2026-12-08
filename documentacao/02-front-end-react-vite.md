# 02 · Front-end: React, Vite e companhia

## React 18

**O que é:** uma biblioteca JavaScript para montar interfaces a partir de **componentes**: funções que recebem dados (props) e devolvem o que deve aparecer na tela, escrito em **JSX** (HTML dentro do JavaScript).

**Onde começa:** `src/main.jsx` pega a `<div id="root">` do `index.html` e coloca o app inteiro dentro dela.

```jsx
// src/main.jsx
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

`StrictMode` só existe em desenvolvimento: ele roda alguns efeitos duas vezes de propósito, para revelar bugs (por exemplo, um `useEffect` que não se limpa).

### Componentes e props

Exemplo real: `src/Components/ui/Button.jsx` é **um componente que vira três coisas diferentes** conforme as props:

```jsx
// to → Link interno · href → link externo (abre em nova aba) · sem ambos → <button>
if (to)   return <Link to={to} className={cls}>{content}</Link>;
if (href) return <a href={href} className={cls} target="_blank" rel="noopener noreferrer">{content}</a>;
return <button type="button" className={cls}>{content}</button>;
```

Uso:

```jsx
<Button to="/portfolio" variant="secondary">Explorar portfólio</Button>       // navegação interna
<Button href={buildWhatsAppUrl(messages.booking)} icon={CalendarDays}>…</Button> // abre o WhatsApp
<Button type="submit" block disabled={submitting}>Confirmar</Button>           // botão de formulário
```

Repare em `icon: Icon` na lista de props: o componente do ícone é recebido como prop e renderizado como `<Icon />`. Em JSX, componente precisa começar com letra maiúscula, por isso o renome.

### Hooks usados no projeto

| Hook | Para que serve | Onde |
|------|----------------|------|
| `useState` | Guardar um valor que, ao mudar, redesenha a tela | `BookingPage.jsx` (data, horário, formulário, erros) |
| `useEffect` | Rodar algo depois de renderizar (buscar dados, mexer no `document`) | `BookingPage.jsx` (carregar agenda), `useDocumentMeta.js` (título da aba) |
| `useMemo` | Guardar um cálculo e só refazer se as dependências mudarem | `BookingPage.jsx` (`selectedDay`) |
| `useCallback` | Guardar uma função para ela não mudar a cada render | `BookingPage.jsx` (`refreshAvailability`) |
| `useLocation`, `useSearchParams` | Ler a URL atual (React Router) | `Layout.jsx`, `BookingPage.jsx` |

### Hook personalizado: `useDocumentMeta`

Você pode criar seus próprios hooks juntando os nativos. `src/lib/useDocumentMeta.js` troca o título da aba e as meta tags de cada página:

```js
export default function useDocumentMeta({ title, description }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${site.name}` : `${site.name} | ${site.role} em ${site.city}`;
    document.title = fullTitle;
    setMeta('meta[name="description"]', "content", description);
    // …og:title e og:description
  }, [title, description]);
}
```

Cada página chama `useDocumentMeta({ title: "Agendar horário", description: "…" })` no topo.

### Conteúdo separado do layout (`src/data/`)

Textos, preços, endereço, depoimentos e fotos ficam em arquivos JS em `src/data/`, e não espalhados nos componentes:

```js
// src/data/services.js
export const services = [
  { id: "gel",       name: "Extensão de Unha",   price: 90,  … },
  { id: "fibra",     name: "Fibra de Vidro",     price: 120, featured: true, … },
  { id: "blindagem", name: "Blindagem da Fibra", price: 130, … },
];
export const lowestPrice = Math.min(...services.map((s) => s.price));
```

Vantagem: para trocar um preço ou o telefone, mexe-se em um lugar só. Os campos ainda sem confirmação da cliente ficam vazios e a interface simplesmente não os mostra.

## Vite 5

**O que é:** a ferramenta que (1) sobe um servidor de desenvolvimento muito rápido, com recarregamento instantâneo ao salvar, e (2) gera o **build** de produção: junta, minifica e otimiza tudo em `dist/`.

```js
// vite.config.js
export default defineConfig({
  plugins: [react(), svgr()],
  base: "/marina-fiori",
  server: {
    proxy: { "/api": "http://localhost:3333" },
  },
});
```

| Opção | O que faz |
|-------|-----------|
| `plugins: [react()]` | Entende JSX e habilita o *Fast Refresh* (atualiza o componente sem perder o estado) |
| `plugins: [svgr()]` | Permite importar um `.svg` como componente React. Está instalado, mas hoje nenhum arquivo usa (os ícones vêm do lucide-react) |
| `base: "/marina-fiori"` | O site publicado fica em `douglasrodriguesgit.github.io/marina-fiori/`, então todos os caminhos de arquivos recebem esse prefixo |
| `server.proxy` | Em desenvolvimento, tudo que começa com `/api` é repassado para a API na porta 3333. Explicado em [05-integracao-front-api.md](05-integracao-front-api.md) |

**Imagens importadas:** quando você faz `import heroImg from "../Assets/images/hero/maos-nude.webp"`, o Vite devolve a URL final do arquivo (com hash no nome no build, para o navegador não usar uma versão velha em cache).

**Variáveis de ambiente:** só as que começam com `VITE_` chegam ao código do navegador, via `import.meta.env.VITE_API_URL`. Isso evita vazar segredos por acidente: qualquer coisa no front é pública.

Scripts (`package.json` da raiz):

```
npm run dev       → servidor de desenvolvimento (http://localhost:5173/marina-fiori/)
npm run build     → gera dist/
npm run preview   → serve o dist/ localmente para conferir o build
npm run lint      → ESLint
npm run deploy    → build + publica no GitHub Pages
```

## React Router 6

**O que é:** faz a navegação entre páginas **sem recarregar o site** (SPA, *Single Page Application*). Há um único `index.html`; o React troca o conteúdo conforme a URL.

```jsx
// src/App.jsx
<HashRouter>
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<HomePage />} />
      <Route path="sobre" element={<AboutPage />} />
      <Route path="portfolio" element={<PortfolioPage />} />
      <Route path="depoimentos" element={<TestimonialsPage />} />
      <Route path="precos" element={<PricingPage />} />
      <Route path="agendar" element={<BookingPage />} />

      {/* Compatibilidade com links antigos */}
      <Route path="meconheca" element={<Navigate to="/sobre" replace />} />
      <Route path="preco" element={<Navigate to="/precos" replace />} />
      <Route path="whatsapp" element={<Navigate to="/agendar" replace />} />

      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>
</HashRouter>
```

Pontos para estudar:

- **Por que `HashRouter` (URLs com `#/`)?** O GitHub Pages só serve arquivos. Se alguém abrir direto `…/marina-fiori/sobre`, o servidor procura uma pasta `sobre/` e devolve 404. Com `…/marina-fiori/#/sobre`, o servidor sempre entrega o `index.html` e o React lê o que vem depois do `#`. Com `BrowserRouter` (URLs sem `#`) seria preciso um servidor configurado para redirecionar tudo ao `index.html`.
- **Rota de layout:** `<Route element={<Layout />}>` sem `path` envolve todas as páginas. O `Layout` desenha Header, Footer e o botão do WhatsApp, e coloca a página atual no lugar do `<Outlet />`.
- **`Navigate` com `replace`:** redireciona as URLs antigas do site anterior sem deixar a URL antiga no histórico.
- **`path="*"`:** qualquer URL que não bateu com as anteriores cai na página 404.
- **Parâmetro de busca:** `/agendar?servico=fibra` pré-seleciona o procedimento. A página lê com `useSearchParams()`.

O `Layout.jsx` também resolve um detalhe comum de SPA: ao trocar de página, a rolagem ficaria no meio. O componente `ScrollToTop` volta ao topo sempre que `pathname` muda:

```jsx
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  return null;
}
```

E `<main key={pathname} className="page-enter">` força o React a recriar o `<main>` a cada página, o que reinicia a animação CSS de entrada.

## CSS: Modules, tokens e estilos globais

O projeto usa **CSS puro**, sem Tailwind ou styled-components, organizado em duas camadas.

### 1. Estilos globais (`src/styles/`)

```css
/* src/styles/global.css */
@import "./tokens.css";      /* variáveis: cores, fontes, espaçamentos, raios, sombras */
@import "./reset.css";       /* zera margens e padrões dos navegadores */
@import "./typography.css";  /* classes de texto: .display, .title-lg, .body-sm, .label… */
```

### 2. Design tokens (variáveis CSS)

Toda cor, espaçamento e duração de animação é uma variável em `tokens.css`:

```css
:root {
  --color-primary: #535f4f;     /* verde-sálvia da marca */
  --color-secondary: #7e5443;
  --color-bg: #fafaf3;
  --font-body: "Plus Jakarta Sans", system-ui, sans-serif;
  …
}

/* Acessibilidade: quem pediu menos movimento no sistema não vê animações */
@media (prefers-reduced-motion: reduce) {
  :root { --dur-fast: 0ms; --dur: 0ms; --dur-slow: 0ms; }
}
```

Assim, mudar a cor da marca é trocar uma linha. E os componentes usam `var(--color-primary)` em vez de repetir `#535f4f`.

### 3. CSS Modules (`*.module.css`)

Cada componente tem seu arquivo `NomeDoComponente.module.css`. O Vite transforma cada classe num nome único (ex.: `.button` vira `_button_x7k2a`), então **duas classes `.title` em arquivos diferentes nunca se misturam**.

```jsx
import styles from "./Button.module.css";
const cls = [styles.button, styles[variant], styles[size]].join(" ");
```

Para estilizar uma classe que vem de fora (de uma biblioteca), usa-se `:global(...)`:

```css
/* PortfolioCarousel.module.css: a classe ativa é criada pelo Swiper */
.thumb:global(.swiper-slide-thumb-active) { … }
```

### Fontes

Carregadas do **Google Fonts** no `index.html` (Bodoni Moda e Plus Jakarta Sans), com `preconnect` para o navegador abrir a conexão mais cedo.

> **Ponto de atenção para estudo:** `tokens.css` define `--font-display: "Poppins"`, mas o `index.html` não carrega a Poppins. Na prática, os títulos caem na fonte reserva (`sans-serif`) do sistema. Ou se adiciona a Poppins no link do Google Fonts, ou se troca a variável para "Bodoni Moda", que já é carregada.

## Swiper (carrosséis)

**O que é:** biblioteca de carrossel com suporte a toque, teclado e acessibilidade. Usada em `PortfolioCarousel.jsx` (foto grande + miniaturas) e `TestimonialsPage.jsx`.

```jsx
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Thumbs } from "swiper/modules";
import "swiper/css";
import "swiper/css/thumbs";

<Swiper
  modules={[Thumbs, Keyboard, A11y]}
  thumbs={{ swiper: thumbs && !thumbs.destroyed ? thumbs : null }}
  keyboard={{ enabled: true }}
  a11y={{ prevSlideMessage: "Foto anterior", nextSlideMessage: "Próxima foto" }}
>
  {items.map((item) => <SwiperSlide key={item.id}>…</SwiperSlide>)}
</Swiper>
```

- O Swiper é **modular**: você importa só os módulos que vai usar (`Thumbs`, `Keyboard`, `A11y`), o que deixa o build menor.
- **Integração entre dois carrosséis:** o carrossel principal recebe a instância do carrossel de miniaturas (`thumbs`), guardada num `useState` via `onSwiper`.
- **Botões próprios:** em Depoimentos, os botões de seta são componentes do projeto (`IconButton`) que chamam `swiper.slidePrev()` e `swiper.slideNext()` na instância guardada.

## lucide-react (ícones)

Cada ícone é um componente React em SVG: `import { CalendarDays, MapPin } from "lucide-react"`. Só os ícones importados entram no build (*tree-shaking*). O projeto sempre passa `aria-hidden="true"` em ícones decorativos, para o leitor de tela não ler "imagem" à toa.

Os ícones de redes sociais (WhatsApp, Instagram…) não existem no lucide e foram desenhados à mão em `src/Components/ui/SocialIcons.jsx`.

## Integrações sem API: WhatsApp e Google Maps

**WhatsApp:** não usa API paga. O site monta um link `https://wa.me/<número>?text=<mensagem>`, que abre o WhatsApp com a mensagem já escrita.

```js
// src/lib/whatsapp.js
export const buildWhatsAppUrl = (text = "") =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const messages = {
  default: "Olá, Marina! Vim pelo site.",
  booking: "Olá, Marina! Gostaria de agendar um horário.",
  service: (name) => `Olá, Marina! Gostaria de agendar: ${name}.`,
  doubt: "Olá, Marina! Tenho uma dúvida sobre qual procedimento é ideal para mim.",
};
```

`encodeURIComponent` é essencial: transforma espaços, acentos e `!` em códigos válidos de URL (`Olá` vira `Ol%C3%A1`).

**Google Maps:** o rodapé usa um link de busca (`google.com/maps/search/?api=1&query=…`), que não precisa de chave de API.

## Acessibilidade aplicada

Pontos que aparecem pelo código e valem estudar:

- `aria-label` em botões que só têm ícone ("Conversar pelo WhatsApp", "Próximos dias").
- `aria-pressed` nos botões de dia e horário selecionados.
- `aria-invalid` e `aria-describedby` ligando o campo à mensagem de erro.
- `aria-live="polite"` no card de dados: o leitor de tela anuncia quando aparece a confirmação.
- `role="alert"` nas mensagens de erro.
- `prefers-reduced-motion` desliga animações.
- Todas as fotos com `alt` descritivo, `loading="lazy"` e `decoding="async"` fora da primeira dobra.
