# 05: Plano de migração

Execução incremental: cada fase deixa o site funcionando e pode virar um commit/PR próprio.
Antes de começar: `npm install` e `npm run dev` para confirmar que o projeto atual sobe.

## Fase 0: Limpeza (sem mudança visual)

- [ ] Remover código morto: `Portfolio/ControlledCarousel.jsx`, `Portfolio/SlideSwiper.jsx`, `Price/Teste.jsx`, `Whatsapp/Whatsapp.jsx`, `Header.module.css`, `Map/Map.jsx`.
- [ ] **Revogar ou restringir a Google Maps API key** que está em `Map.jsx` (ação no Google Cloud Console, feita pelo dono da conta). Apagar o arquivo não tira a chave do histórico do git.
- [ ] Remover dependências: `bootstrap`, `react-bootstrap`, `@react-google-maps/api`.
- [ ] Remover assets duplicados ou não usados: `icons/adição.svg`, `icons/subtração.svg`, `icons/arrow-left.svg`/`arrow-right.svg` (ou as versões camelCase), `image/portfolio/center|left|right/` (confirmar antes se a cliente quer essas fotos no novo portfólio), `image/map.jpg`.
- [ ] Corrigir o favicon no `index.html`.
- [ ] Rodar `npm run lint` e `npm run build` sem erros.

**Pronto quando:** build passa e o site fica visualmente idêntico.

## Fase 1: Fundação

- [ ] Renomear `src/Components` → `src/components` e `src/Assets` → `src/assets` (com `git mv` via nome temporário, por causa do Windows).
- [ ] Criar `src/styles/{tokens,reset,typography,global}.css` conforme `02-design-tokens.md` e importar `global.css` no `main.jsx`.
- [ ] Trocar fontes no `index.html` (Bodoni Moda + Plus Jakarta Sans) e remover o `@import` do `App.css`.
- [ ] Criar `src/data/*` com o **conteúdo atual** (seção "Conteúdo real" de `01-estado-atual.md`).
- [ ] Criar `lib/whatsapp.js` e `lib/useDocumentMeta.js`.
- [ ] Instalar `lucide-react`.
- [ ] Converter as imagens pesadas para WebP (`intro.svg`, `introduction.svg`, `marina-fiori.svg`) e otimizar `portfolio*.jpg`.

**Pronto quando:** tokens disponíveis globalmente e páginas antigas ainda funcionando (o `App.css` antigo convive até a Fase 3).

## Fase 2: Componentes base + layout

- [ ] `ui/`: Button, Badge, Chip, Card, FeatureItem, Stat, SectionHeader, ArchImage, StarRating, Accordion, IconButton, Field.
- [ ] `layout/`: Layout, Header (sticky + blur + CTA), MobileMenu (acessível), Footer (dados de `site.js`), ScrollToTop, WhatsAppFab.
- [ ] `sections/`: PageHero, CtaBanner, StatsBand.
- [ ] Rotas novas + redirecionamentos (`03-arquitetura-alvo.md` › Rotas) + 404.

**Pronto quando:** header e footer novos aparecem em todas as páginas, o menu mobile funciona por teclado e os links antigos (`/#/meconheca`, `/#/preco`) redirecionam.

## Fase 3: Páginas (uma por commit, nesta ordem)

1. [ ] **Home**: hero + StatsBand.
2. [ ] **Preços**: ServiceCard, ComparisonTable (condicional), FAQ, CTA dark.
3. [ ] **Agendar**: formulário em 3 passos + mensagem de WhatsApp. Testar a URL gerada em celular real.
4. [ ] **Portfólio**: chips + PortfolioCarousel + thumbs.
5. [ ] **Depoimentos**: carrossel de TestimonialCard + ImageTiles.
6. [ ] **Sobre**: retrato em arco + cards + refúgio (condicional às fotos).
7. [ ] Remover `App.css` antigo, `TitlePages`, `Head.jsx`, `Slide/` e os componentes antigos de página.

A ordem prioriza conversão: Home → Preços → Agendar fecham o funil principal.

## Fase 4: Polimento

- [ ] Animações de entrada (fade + 12px de translate, via `IntersectionObserver`), respeitando `prefers-reduced-motion`. Substitui o `.animeLeft`.
- [ ] Meta tags: description por página, Open Graph (`og:image` com foto do trabalho), `theme-color: #535f4f`.
- [ ] Lighthouse mobile: Performance ≥ 90, Acessibilidade ≥ 95, SEO ≥ 95.
- [ ] Testar em 360px, 390px, 768px, 1024px, 1280px e 1440px.
- [ ] Seções opcionais da Home (prévias de serviços/depoimentos/portfólio), se aprovadas.
- [ ] Atualizar o `README.md` do projeto (stack, paleta, scripts).

## Critérios gerais de aceite

- Nenhum hex, sombra ou `font-size` em px solto em CSS de componente (exceto dentro de `tokens.css`).
- Nenhuma URL `wa.me` fora de `lib/whatsapp.js`.
- Nenhum texto ou número que não esteja em `01-estado-atual.md` ou aprovado em `06-pendencias-conteudo.md`.
- `npm run lint` e `npm run build` limpos; deploy via `npm run deploy` funcionando com `HashRouter`.
