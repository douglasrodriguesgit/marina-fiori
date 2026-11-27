# 02: Design tokens (conciliados)

## Por que conciliar

O `DESIGN.md` traz **duas paletas diferentes**:

| Papel | Tokens YAML (topo do arquivo) | Texto em prosa ("Color Roles") |
|-------|-------------------------------|--------------------------------|
| Primary | `#535F4F` | `#6E7B69` |
| Secondary | `#7E5443` / container `#FDC5AF` | `#D8A48F` |
| Tertiary | `#725A38` | `#C5A880` |
| Background | `#FAFAF3` | `#FAF8F5` |
| Texto | `#1A1C19` | `#2B2D29` |

Os mockups (footer, botões primários, chips ativos) usam o sage escuro (`~#535F4F`) e um fundo off-white levemente esverdeado (`~#FAFAF3`), ou seja, seguem os **tokens YAML**.

**Decisão:** os tokens YAML são a fonte de verdade. Os tons da prosa entram como apoio: hover, superfícies e acentos decorativos.
Isso também resolve o contraste: o `#6E7B69` com texto claro dá ≈ 4.47:1 (reprova AA para texto normal), enquanto o `#535F4F` passa de 6:1.

## Arquivo `src/styles/tokens.css`

```css
:root {
  /* ---------- Cor: marca ---------- */
  --color-primary:            #535f4f; /* botões, footer, chips ativos, links ativos */
  --color-primary-hover:      #465242;
  --color-primary-soft:       #6e7b69; /* ícones, detalhes, bordas de destaque */
  --color-primary-tint:       rgba(83, 95, 79, 0.08); /* hover do ghost, fundo de ícone */
  --color-primary-fixed:      #d9e7d1; /* badges "Livre", ícone verde claro */
  --color-on-primary:         #ffffff;

  --color-secondary:          #7e5443; /* texto sobre rosé, números de destaque */
  --color-secondary-container:#fdc5af; /* badge "Fortalecimento", ícones rosé */
  --color-secondary-soft:     #d8a48f; /* borda de avatar */
  --color-secondary-fixed:    #ffdbcd;

  --color-tertiary:           #725a38; /* texto dourado legível (ex.: "ATENDIMENTO EXCLUSIVO") */
  --color-gold:               #c5a880; /* estrelas, aspas, divisores decorativos (não usar em texto) */
  --color-tertiary-fixed:     #fedeb2; /* ícone âmbar */

  /* ---------- Cor: superfícies ---------- */
  --color-bg:                 #fafaf3; /* canvas */
  --color-surface:            #ffffff; /* cards elevados */
  --color-surface-low:        #f4f4ee; /* faixas de seção alternadas */
  --color-surface-container:  #eeeee8; /* cards recuados, chips inativos, botão secundário */
  --color-surface-high:       #e8e9e2;

  /* ---------- Cor: texto e linhas ---------- */
  --color-text:               #1a1c19;
  --color-text-muted:         #444842;
  --color-text-subtle:        #757871; /* legendas; mínimo 13px */
  --color-border:             #e5e0d8; /* hairline */
  --color-border-strong:      #c4c8bf;
  --color-on-dark:            #f1f1eb; /* texto sobre o footer */
  --color-on-dark-muted:      rgba(241, 241, 235, 0.72);
  --color-error:              #ba1a1a;

  /* ---------- Tipografia ---------- */
  --font-display: "Bodoni Moda", "Didot", Georgia, serif;
  --font-body:    "Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif;

  /* ---------- Espaçamento ---------- */
  --space-xs: 0.25rem;
  --space-sm: 0.5rem;
  --space-md: 1rem;
  --space-lg: 1.5rem;
  --space-xl: 2.5rem;
  --space-2xl: 4rem;
  --space-3xl: 6rem;          /* respiro entre seções no desktop */
  --gutter: 1.5rem;
  --page-padding: 3rem;       /* 2rem tablet, 1.25rem mobile (ver media queries) */
  --container-max: 1600px;
  --container-narrow: 880px;  /* blocos centrais: CTA, FAQ */

  /* ---------- Raios ---------- */
  --radius-sm: 0.25rem;
  --radius: 0.5rem;           /* botões, inputs */
  --radius-md: 0.75rem;
  --radius-lg: 1rem;          /* cards */
  --radius-xl: 1.5rem;        /* banners, CTA grande */
  --radius-full: 9999px;      /* pills, avatares */
  --radius-arch: 999px 999px var(--radius-lg) var(--radius-lg); /* "Atelier Arch" */

  /* ---------- Sombras ---------- */
  --shadow-soft: 0 12px 32px -8px rgba(83, 95, 79, 0.10), 0 4px 12px -2px rgba(26, 28, 25, 0.04);
  --shadow-card: 0 1px 2px rgba(26, 28, 25, 0.04);

  /* ---------- Movimento ---------- */
  --ease: cubic-bezier(0.2, 0.7, 0.2, 1);
  --dur-fast: 150ms;
  --dur: 300ms;
  --dur-slow: 500ms;

  /* ---------- Header ---------- */
  --header-h: 80px;
  --header-bg: rgba(250, 250, 243, 0.85);
}

@media (max-width: 1023px) { :root { --page-padding: 2rem;    --gutter: 1.25rem; --header-h: 68px; } }
@media (max-width: 767px)  { :root { --page-padding: 1.25rem; --gutter: 1rem;    --space-3xl: 4rem; } }

@media (prefers-reduced-motion: reduce) {
  :root { --dur-fast: 0ms; --dur: 0ms; --dur-slow: 0ms; }
}
```

## Tipografia

Carregar uma única vez no `index.html`, com `preconnect`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
```

Escala (classes utilitárias em `src/styles/typography.css`; os valores mobile entram abaixo de 768px):

| Classe | Fonte | Desktop | Mobile | Uso |
|--------|-------|---------|--------|-----|
| `.display` | Bodoni 400, `-0.02em` | 56/64 | 36/44 | H1 da Home e das páginas internas |
| `.headline` | Bodoni 400, `-0.015em` | 40/48 | 28/36 | Títulos de seção, CTA |
| `.headline-md` | Bodoni 400 | 28/36 | 24/32 | Nome de serviço, título de card editorial |
| `.title-lg` | Jakarta 600 | 20/28 | 18/26 | Título de card de UI |
| `.title-md` | Jakarta 600 | 16/24 | 16/24 | Nome de cliente, itens |
| `.body-lg` | Jakarta 400 | 18/28 | 16/26 | Lead/intro |
| `.body` | Jakarta 400 | 15/24 | 15/24 | Texto corrido |
| `.body-sm` | Jakarta 400 | 13/20 | 13/20 | Legendas |
| `.eyebrow` | Jakarta 600, **UPPERCASE**, `0.12em` | 12/16 | 11/14 | Rótulo acima de títulos, badges |
| `.label` | Jakarta 500, **UPPERCASE**, `0.08em` | 11/14 | 11/14 | Chips, rótulos de formulário |

**Itálico de destaque**: nos mockups, parte do título vem em Bodoni itálico com cor primária ("Beleza e saúde *das unhas*", "Agende seu *Horário*"). Padronizar com `<em className="accent">` em **toda** página interna. Os mockups fazem isso de forma inconsistente: Portfólio e Depoimentos ficam inteiros em itálico, Sobre não tem itálico. Regra: **uma palavra ou expressão final em itálico sage, o resto reto em `--color-text`.**

**Logotipo**: "Marina Fiori" em Bodoni itálico + "ATELIER & NAIL ART" em `.eyebrow`. Hoje o logo é um SVG (`brand.svg`); verificar com a cliente se ele continua ou se o lettering novo o substitui (ver pendências).

## Grid e breakpoints

| Faixa | Colunas | Gutter | Padding lateral |
|-------|---------|--------|-----------------|
| ≥ 1024px | 12 | 1.5rem | 3rem (conteúdo máx. 1600px) |
| 768–1023px | 8 | 1.25rem | 2rem |
| < 768px | 4 | 1rem | 1.25rem |

Alvos de toque com no mínimo 48px de altura no mobile.

## Elevação

1. **Base**: `--color-bg`, sem borda.
2. **Card**: `--color-surface` + `1px solid var(--color-border)` + `--shadow-card`.
3. **Recuado**: `--color-surface-container`, sem borda (feature cards, chips, botão secundário).
4. **Flutuante**: `--shadow-soft` (header ao rolar, badge sobre foto, card em hover, card de preço em destaque).
5. **Header**: `--header-bg` + `backdrop-filter: blur(12px)` + borda inferior `rgba(229,224,216,.7)` aparecendo só depois de rolar.

## Formas

- Botões e inputs: `--radius`. Cards: `--radius-lg`. Banners/CTA: `--radius-xl`.
- **Atelier Arch** (`--radius-arch`): só em fotos de destaque (hero da Home, retrato no Sobre). Não usar em galerias, para o arco continuar especial.
- Pills: badges, chips de filtro, contador "01 / 05", setas circulares.
- Imagens: proporção **4:5** (retrato) ou **1:1** (detalhe). Hover em galeria: `scale(1.02)` em 500ms.

## Ícones

Os mockups usam ícones de traço fino (estilo Material Symbols Outlined / Lucide).
**Decisão**: usar `lucide-react` (tree-shakeable, traço 1.5px, combina com a Jakarta). Tamanho padrão 20px; 16px dentro de botões.
