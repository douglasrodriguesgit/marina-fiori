# 01: Estado atual do projeto

Levantamento feito em 26/11/2026 sobre o branch `main` (commit `dda1a1b`).

## Stack

| Item | Versão / valor |
|------|----------------|
| Build | Vite 5 (`vite.config.js` com `base: "/marina-fiori"` e plugin `vite-plugin-svgr`) |
| UI | React 18.2, JavaScript (sem TypeScript) |
| Roteamento | `react-router-dom` 6, `HashRouter` (URLs `/#/portfolio`) |
| Estilo | CSS global (`src/App.css`) + CSS Modules por componente |
| Carrossel | `swiper` 11 (Portfólio), slide caseiro com `useRef` (Depoimentos) |
| Deploy | `gh-pages -d dist` → https://douglasrodriguesgit.github.io/marina-fiori/ |
| Dependências sem uso | `bootstrap`, `react-bootstrap` (só no arquivo morto `ControlledCarousel.jsx`), `@react-google-maps/api` (mapa comentado), `prop-types` |

## Árvore atual

```
index.html                     # lang pt-BR, favicon com caminho /public/... (quebra no build)
vite.config.js
src/
├── main.jsx                   # ReactDOM.createRoot → <App/>
├── App.jsx                    # HashRouter + Header + Routes + Footer
├── App.css                    # reset, variáveis, .title/.subtitle, estilos do HEADER e do menu mobile
├── Assets/
│   ├── icons/                 # brand.svg, brandLight.svg, setas (duplicadas: arrow-left / arrowLeft), adição/subtração (duplicadas com e sem acento)
│   ├── image/
│   │   ├── intro.svg               5.3 MB  (raster embutido em SVG)
│   │   ├── marina-fiori.svg        4.9 MB  (foto da Marina, raster embutido em SVG)
│   │   ├── marina-fiori.jpg, map.jpg
│   │   ├── portfolio/portfolio1..8.jpg + subpastas center/ left/ right/ (não usadas)
│   │   ├── price/bg.svg
│   │   └── testimony/testimony-1..9.jpg
│   ├── introduction.svg       5.3 MB  (fundo da Home)
│   ├── introduction.jpg
│   └── redes/                 # instagram, tiktok, whatsappDark, whatsappLight, contact
└── Components/
    ├── Head.jsx               # altera document.title e meta description
    ├── Header.jsx             # logo + menu + hambúrguer (estilos vêm do App.css)
    ├── Header.module.css      # NÃO é importado por ninguém (código morto)
    ├── TitlePages.jsx/.css    # h1 das páginas internas (Moon Dance, margin-left fixo de 27rem)
    ├── Home/                  # hero: texto + botão WhatsApp + imagem de fundo
    ├── AboutMe/               # "Me conheça": nome vertical + foto + 2 parágrafos
    ├── Portfolio/
    │   ├── Portfolio.jsx      # Swiper com 8 fotos + link de agendamento
    │   ├── ControlledCarousel.jsx  # morto; importa 'components/ExampleCarouselImage', que não existe
    │   └── SlideSwiper.jsx    # morto, vazio
    ├── Price/
    │   ├── Price.jsx          # 3 serviços com preço fixo no JSX
    │   └── Teste.jsx          # morto
    ├── Slide/Slide.jsx        # carrossel de depoimentos; 9 depoimentos escritos à mão em 3 blocos
    ├── Testimony/Testimony.jsx# monta o array de slides (firstSlide/secondSlide/thirdSlide)
    ├── Footer/                # logo, redes (sem link), horários, endereço
    ├── Map/Map.jsx            # Google Maps com API key no código (comentado no Footer)
    └── Whatsapp/Whatsapp.jsx  # vazio; mesmo assim está registrado na rota /whatsapp
```

## Rotas atuais

| Rota | Componente | Título (`Head`) |
|------|-----------|-----------------|
| `/` | `Home` | Home |
| `/meconheca` | `AboutMe` | Sobre mim |
| `/portfolio` | `Portfolio` | Portfolio |
| `/preco` | `Price` | Preço |
| `/depoimentos` | `Testimony` | Depoimentos |
| `/whatsapp` | `Whatsapp` (vazio) | (nenhum) |

O menu do Header não tem "Início" nem "Agendar". O link do WhatsApp (`https://wa.me/5519988006300`) aparece repetido em `Header.jsx`, `Home.jsx` e `Portfolio.jsx`.

## Identidade visual atual

- **Fontes**: Moon Dance (script, títulos), Poppins 500 (menu) e Roboto (texto), via `@import` do Google Fonts no `App.css`.
- **Cores** (`App.css`, definidas no `body`):
  `--type-color-0 #fff9f9` (fundo rosado) · `-1 #c9c7c1` · `-2 #bcbcb3` · `-3 #95998a` · `-4 #96998a` (praticamente igual à -3) · `-5 #73766a`.
  O texto fica em cinzas claros sobre fundo claro, com **contraste baixo** (ex.: `#bcbcb3` sobre `#fff9f9` ≈ 1.8:1, abaixo do mínimo WCAG de 4.5:1).
- Nome de variável com erro de digitação: `--type-fisrt-regular`.

## Conteúdo real hoje no site

Esses textos são o ponto de partida da cliente e devem ser preservados ou reescritos com aprovação dela.

- **Home**: "by Marina Fiori", "Beleza e saúde das unhas", parágrafo sobre manutenção do alongamento, "Nail Designer em Campinas.", botão "Faça seu agendamento".
- **Sobre**: 8 anos de atuação, especialista em fibra de vidro, acabamento natural e espessura fina.
- **Preços**: Extensão de unha (gel) R$ 90,00 · Fibra de vidro R$ 120,00 · Blindagem da fibra R$ 130,00 (descrições completas em `Price.jsx`).
- **Depoimentos**: 9 clientes (Daniela, Mariana, Camila, Kátia, Lorena, Flávia, Juliana, Marcela, Patrícia), com fotos `testimony-1..9.jpg`.
- **Footer**: seg-sex 08:00–18:00 · sáb-dom 08:00–12:00 · feriados fechado · endereço **Rua Professor Flávio Wusterberg, 1086, Campinas-SP** (alterado no commit `e7aeb8c`).
- **Redes**: WhatsApp (19) 98800-6300. TikTok e Instagram têm ícone, mas **sem URL**.

## Problemas encontrados

### Funcionais / técnicos
1. `Header.module.css` não é usado; os estilos do header estão no CSS global com `margin-left` negativo por breakpoint (`-3rem`, `-8.2rem`). Por isso o layout quebra entre larguras.
2. O menu mobile esconde links com `visibility: hidden`, o hambúrguer é um `<span>` com `onClick` (sem teclado) e `aria-expanded` fica sempre `"false"`. O menu também não fecha ao navegar.
3. Arquivos mortos: `ControlledCarousel.jsx` (importa módulo inexistente; quebraria o build se fosse importado), `SlideSwiper.jsx`, `Teste.jsx`, `Whatsapp.jsx`, `Header.module.css`, subpastas `portfolio/center|left|right`.
4. `Portfolio.jsx` monta um array `data` que nunca é usado e repete 8 `<SwiperSlide>` à mão. Chama `register()` do Swiper Elements e também usa `swiper/react` (um dos dois sobra).
5. `Slide.jsx` tem os 9 depoimentos escritos dentro de três `if`s (`firstSlide`/`secondSlide`/`thirdSlide`). As setas são `<span>` sem rótulo acessível e o slide não reage a resize.
6. `Price.module.css` usa larguras fixas (`1200px`, `800px`, `600px`, ...) e dois `@media (max-width: 450px)` seguidos.
7. **Imagens pesadas**: três SVGs com raster embutido somam cerca de 15 MB (`intro.svg`, `introduction.svg`, `marina-fiori.svg`). O first load fica muito lento no celular.
8. **Segurança**: `Map.jsx` tem uma Google Maps API key versionada no repositório. Mesmo comentada, ela está pública no GitHub. Recomendação: revogar ou restringir a chave no Google Cloud Console e remover o arquivo.
9. `index.html` aponta o favicon para `/public/favicon.svg`. Com `base: /marina-fiori` o caminho correto é `favicon.svg` (o Vite resolve o `public/`).
10. `Head.jsx` usa `querySelector("meta[name= description]")` (funciona, mas é frágil) e não define Open Graph.
11. Redes sociais do footer são `<li>` sem `<a>`, então não são clicáveis.

### Visuais
- A tipografia script (Moon Dance) e as cores acinzentadas de baixo contraste vão contra a direção editorial do `DESIGN.md`.
- O alinhamento depende de margens mágicas (`margin-left: 27rem` no título, `margin: auto 60px auto auto` em Preços), sem grid nem container consistente.
- Não existe sistema de botões, cards ou badges: cada página estiliza o seu.
