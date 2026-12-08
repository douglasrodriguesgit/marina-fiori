# 04: Especificação das páginas

Cada página segue o mockup correspondente em `imagens_layout/`, com os **ajustes de harmonização** marcados com ✦. Os ajustes servem para manter consistência entre as telas, já que os mockups foram gerados separadamente e divergem em detalhes.

## Regras globais de harmonização

✦ **Um único padrão de cabeçalho de página** (`PageHero`): badge pill com ponto + título `.display` com a parte final em itálico sage + lead `.body-lg` em `--color-text-muted`, máx. 60ch.
  - Páginas de conteúdo/galeria (Portfólio, Depoimentos): **centralizado**.
  - Páginas de ação/informação (Preços, Agendar): **alinhado à esquerda**, com um elemento de confiança à direita.
  - Sobre: sem PageHero; a seção do retrato já cumpre esse papel.

✦ **Um único CTA de fechamento por página** (`CtaBanner`), sempre antes do footer, alternando variantes para não repetir:
  Home → (StatsBand já fecha) · Sobre → `light` · Portfólio → `card` · Depoimentos → `light` (faixa) · Preços → `dark` · Agendar → nenhum.

✦ **Ritmo de fundo**: seções alternam `--color-bg` e `--color-surface-low`, nunca dois `surface-low` seguidos. Padding vertical `--space-3xl`.

✦ **Botões**: primário sempre com ícone à direita (calendário para agendar, seta para navegar). Secundário em `--color-surface-container`, sem borda. Os mockups misturam ghost com borda e sem borda; padronizar **sem borda**.

✦ **Feature items** (ícone + título + texto) têm um só visual em todas as páginas: quadrado 40px `--radius-md` com fundo tonal (sage, rosé ou âmbar fixos) + `.title-md` + `.body-sm` muted.

✦ **Números**: sempre `Stat` (Bodoni 40–56px + eyebrow). Os mockups usam valores diferentes para a mesma métrica ("2.4k", "1.5k", "+1.500"). Usar **um valor confirmado** e repeti-lo igual em todas as páginas.

---

## Header (todas as páginas)

Referência: topo de qualquer mockup.

- Fixo (`position: sticky; top: 0`), altura `--header-h`, fundo `--header-bg` com blur. Borda e `--shadow-soft` aparecem só após 8px de scroll.
- Esquerda: logo (Bodoni itálico 28px + eyebrow "ATELIER & NAIL ART").
- Centro: links `.body` 15px, `--color-text-muted`. Ativo: `--color-text` + sublinhado 1px de 100% de largura (como em `depoimentos.png`). Hover: sublinhado cresce da esquerda (preserva a microinteração atual).
- Direita: ✦ **botão primário pequeno "Agendar horário"** no lugar do ícone de usuário (não há login) e do link "Agendar Horário" no meio do menu.
- **< 1024px**: logo + botão hambúrguer (48×48). O menu abre como painel em tela cheia sobre `--color-bg`, com links em Bodoni 28px, CTA de agendar no fim e WhatsApp/Instagram embaixo. Trava o scroll do body enquanto aberto.

## Footer (todas as páginas)

Referência: rodapé de qualquer mockup.

- Fundo `--color-primary`, texto `--color-on-dark` e `--color-on-dark-muted`. Padding `--space-2xl` em cima e `--space-xl` embaixo.
- 4 colunas (desktop), 2 (tablet), 1 (mobile):
  1. Logo claro + frase curta da marca.
  2. **Horário de atendimento**: lista de `site.hours`.
  3. **Atelier Campinas**: endereço de `site.address` + link "Como chegar →" (`site.mapsUrl`), ✦ substituindo o Google Maps embutido.
  4. **Conecte-se**: frase + links Instagram / TikTok / WhatsApp com ícone. ✦ O mockup mostra Pinterest; usar as redes que a cliente realmente tem (hoje há ícones de TikTok e Instagram).
- Linha hairline `rgba(241,241,235,.15)` + "© {ano atual} Atelier Marina Fiori" (ano dinâmico). Links "Privacidade" e "Termos" só se as páginas existirem; caso contrário, omitir.

## WhatsApp flutuante (todas exceto `/agendar`)

✦ Não aparece nos mockups, mas é o principal canal de conversão do negócio. Botão pill 56px no canto inferior direito, `--color-primary`, ícone WhatsApp, `--shadow-soft`. No mobile, sobe acima da área segura (`env(safe-area-inset-bottom)`). Abre `buildWhatsAppUrl("Olá, Marina! Vim pelo site.")`.

---

## 1. Home (`/`): `descricao.png`

### Hero (grid 12 col: texto 6–7 col, imagem 5 col)
- Badge: `● ATELIER DE BELEZA & BEM-ESTAR • CAMPINAS`
- H1 `.display`: "Beleza e saúde" + quebra + *"das unhas"* (itálico sage). Mantém o título atual do site.
- Lead `.body-lg`, máx. 52ch: texto do mockup (reescrita do parágrafo atual). Precisa de aprovação da cliente.
- Linha com ícone de pin + `.body-sm` muted: "Nail Designer em Campinas" (✦ sem "Cambuí" até confirmar o bairro; o endereço atual não é no Cambuí).
- Botões: **primário** "Faça seu agendamento" 📅 → `/agendar` · **secundário** "Explorar portfólio" → `/portfolio`.
- Divisor hairline + 2 `FeatureItem` lado a lado: "Fibra & Gel" / "Slim & Natural".
- Imagem: `ArchImage` 4:5 com foto real de mãos. ✦ O mockup mostra um *screenshot do site antigo* dentro do arco (com menu e dots do Swiper). Isso é erro do mockup: usar **só a foto**.
- Badge flutuante sobre a borda inferior esquerda da imagem (card branco `--shadow-soft`): ícone + eyebrow `--color-tertiary` + texto curto.
- ✦ O selo circular "M" no topo do arco sai. É ruído visual e repete o logo.
- Mobile: imagem acima do texto, arco com altura máx. 420px; botões em largura total, empilhados.

### StatsBand (`--color-surface-low`)
- 4 `Stat` em linha (2×2 no mobile). Valores **somente confirmados** (ver pendências). Sugestão de métricas: anos de prática, atendimentos, material esterilizado, avaliação média.

✦ **Seções extras sugeridas para a Home** (o mockup termina direto no footer e a Home fica curta e sem prova social):
1. **Prévia de serviços**: 3 cards compactos (nome, preço "a partir de", link "Ver detalhes" → `/precos`).
2. **Prévia de depoimentos**: 1 depoimento em destaque + link "Ver todos".
3. **Mosaico do portfólio**: 4 tiles 4:5 (reaproveita `ImageTiles`) → `/portfolio`.
Ficam como **opcionais da Fase 4**: só entram se a cliente aprovar.

## 2. Sobre (`/sobre`): `sobre-min.png`

### Seção retrato (grid 5/7)
- Esquerda: "Marina Fiori" vertical (Bodoni itálico, `writing-mode: vertical-rl; rotate(180deg)`, `--color-border-strong`), só ≥ 1024px. Preserva a ideia do layout atual.
- `ArchImage` com o retrato real da Marina (hoje `marina-fiori.svg`, a converter), com moldura deslocada em `--color-surface-container` atrás.
- Badge flutuante "FORMAÇÃO / {certificação}" só se confirmado.
- Direita: eyebrow com traço "— NAIL DESIGNER ESPECIALISTA" · H1 `.display` "Sobre *mim*" ✦ (itálico para seguir a regra global) · 2 parágrafos (o primeiro `.body-lg`, o segundo `.body` muted), baseados no texto atual.
- 2 cards de stat (8+ anos de experiência; atendimentos) com o círculo decorativo tonal no canto.
- Card "O padrão Marina Fiori": lista 2×2 com check (só itens confirmados).
- Rodapé da coluna: assinatura em Bodoni itálico + botão primário "Conheça meus procedimentos →" (`/precos`) + `IconButton` de WhatsApp.

### "O refúgio de cuidado" (`--color-surface-low`)
- `SectionHeader` à esquerda (eyebrow + headline itálica) e texto à direita.
- 3 cards (foto 4:3 + badge sobre a foto + `.title-md` + `.body-sm`): Naturalidade, Espaço, Biossegurança.
- ✦ Depende de fotos reais do atelier. Sem elas, trocar por 3 `FeatureItem` sem foto.

### CTA `light`
- "Pronta para viver essa experiência de autocuidado?" + primário "Agendar meu horário" + secundário "Ver galeria de fotos".

## 3. Portfólio (`/portfolio`): `portfolio.png`

- `PageHero` centralizado: badge "GALERIA EXCLUSIVA DE RESULTADOS", título "*Portfólio*" ✦ (palavra única, então fica toda em itálico), lead.
- **Chips de filtro** (`categories`): filtram as fotos do carrossel; "Todos os trabalhos" ativo por padrão. Os rótulos vêm da cliente; os do mockup são sugestões. No mobile, rolagem horizontal com `scroll-snap`.
- **Carrossel** (`PortfolioCarousel`, Swiper com `Navigation`, `Thumbs`, `Keyboard`, `A11y`):
  - Slide 16:9 desktop / 4:5 mobile, `--radius-xl`, gradiente escuro embaixo (`linear-gradient(to top, rgba(26,28,25,.65), transparent 55%)`).
  - Sobre a foto: tags pill translúcidas, título Bodoni itálico 36px branco, descrição. À direita, eyebrow + destaque ("Técnica exclusiva / Durabilidade…"), só se houver dado.
  - Contador pill "01 / 08" no canto superior direito. Setas circulares brancas nas laterais.
  - Abaixo: miniaturas (ativa com borda sage 2px) + barra de progresso.
  - ✦ Se a foto não tiver título nem descrição cadastrados, o slide mostra só a imagem com o contador. Não inventar legenda.
- 3 `FeatureItem` em cards recuados: Técnica, Cutilagem, Biossegurança (confirmar os textos).
- CTA `card` centralizado (branco, `--shadow-soft`, `--container-narrow`): "Gostou deste resultado?" + primário "Realizar agendamento" + secundário "Dúvidas via WhatsApp" + nota pequena com ícone de relógio.

## 4. Depoimentos (`/depoimentos`): `depoimentos.png`

- `PageHero` centralizado: badge "AVALIAÇÕES REAIS & RECONHECIMENTO", "Depoimentos de *nossas clientes*" ✦ (só o final em itálico; no mockup está tudo em itálico).
- Linha de 3 `Stat` pequenos (nota, atendimentos, esterilização), só com valores confirmados. ✦ "5.0 Google Reviews" só se existir perfil no Google com essa nota, e com link para ele.
- **Carrossel de cards** (3 por vez no desktop, 2 no tablet, 1 com peek no mobile):
  - Card branco com borda hairline; avatar 72px circular com anel `--color-secondary-soft` 2px + selo de check sage; nome `.title-md`; eyebrow "CLIENTE FIEL • {serviço}" (se cadastrado); 5 estrelas `--color-gold`; citação em Bodoni itálico 17px com aspas douradas; rodapé recuado "FREQUÊNCIA: …" (se cadastrado).
  - Controles: setas circulares + contador "01 / 03" no centro.
  - Os **9 depoimentos atuais** viram o array `testimonials`.
- Faixa CTA `light` horizontal: ícone escudo em círculo sage + título "Compromisso com excelência e segurança" + texto + botão primário pill "Agende seu horário também". ✦ A frase "certificada pela Vigilância Sanitária" só entra se confirmada.
- `ImageTiles`: 4 fotos 4:5 com legenda eyebrow branca sobre gradiente, que linkam para `/portfolio`.

## 5. Preços (`/precos`): `precos.png`

- `PageHero` à esquerda: badge "TABELA DE INVESTIMENTO", "Preços e *Serviços*", lead. À direita, card pequeno "Garantia de 7 dias" (✦ só se a política existir; senão, trocar por "Materiais hipoalergênicos" ou omitir).
- **Grid 4/8**:
  - Esquerda (sticky no desktop): foto 4:5 com legenda Bodoni itálico sobre gradiente + card recuado "Avaliação personalizada" com link "Conversar pelo WhatsApp →".
  - Direita: 3 `ServiceCard` empilhados: badge + duração (ícone relógio) · nome em Bodoni itálico `.headline-md` · descrição · coluna de preço com eyebrow "VALOR" + `R$ 120,00` Bodoni 28px + botão "Agendar este" (secundário; **primário no card em destaque**).
  - Card `featured` (Fibra de Vidro): borda `--color-primary-soft` 1.5px + `--shadow-soft` + badge primário "✦ Mais pedido".
  - "Agendar este" → `/agendar?servico={id}` (pré-seleciona no formulário).
  - Mobile: preço e botão descem para baixo da descrição, em linha.
- Faixa `--color-surface-low` com card "Incluso em todos os tratamentos" + 3 pills com check.
- **Comparativo técnico** (`ComparisonTable`): colunas Técnica · Durabilidade · Perfil indicado · Manutenção · Investimento. No mobile vira lista de cards (não rolar a tabela na horizontal). ✦ Só renderiza se os campos `comparison` estiverem preenchidos.
- **FAQ** (`Accordion`, `--container-narrow`): eyebrow "TIRE SUAS DÚVIDAS" + "Perguntas *frequentes*". Perguntas e respostas da cliente (`data/faq.js`).
- CTA `dark` (`--color-primary`, `--radius-xl`, texto claro): "Reserve seu momento de cuidado *e beleza*" + botão `light` (branco) "Escolher data e horário" → `/agendar`.

## 6. Agendar (`/agendar`): `agendamento.png`

> **Atualização (27/11/2026):** a Fase 2 foi implementada com back-end próprio (Node + MySQL). O que vale hoje está em [07-agendamento.md](07-agendamento.md); o texto abaixo fica como histórico da Fase 1.

**Decisão de escopo:** sem back-end, não dá para mostrar vagas reais, horários "Agendado" nem confirmar reserva. Exibir disponibilidade falsa geraria conflito de agenda. Então:

✦ **Fase 1 (esta implementação): pedido de agendamento via WhatsApp.** Mesmo layout de 3 colunas, mas os passos 1 e 2 coletam **preferência**, não reserva:

- `PageHero` à esquerda: badge "ATENDIMENTO PERSONALIZADO", "Agende seu *Horário*", lead ajustado ("Escolha o dia e o período de sua preferência; a Marina confirma pelo WhatsApp."). À direita, pill dupla "Atendimento 1 a 1 | Resposta pelo WhatsApp".
- **Passo 1, Data de preferência**: grade dos próximos 6–9 dias úteis, gerada em JS a partir de `site.hours` (dias com horário "Fechado" ficam desabilitados). Card selecionado em `--color-primary`. Sem contagem de "vagas".
- **Passo 2, Período**: 3 opções grandes ("Manhã", "Tarde", "Qualquer horário"), ou faixas de horário de `site.hours`. Sem rótulos "Livre/Agendado". Abaixo, nota com ícone info ("Chegue com 5 minutos de antecedência…", se confirmado).
- **Passo 3, Seus dados**: Nome · WhatsApp (máscara `(19) 99999-9999`) · Procedimento (select de `services`, pré-selecionado via `?servico=`) · Observações (opcional). Card-resumo com data, período e serviço. Botão primário largo "Enviar pedido pelo WhatsApp" → abre `buildWhatsAppUrl(buildBookingMessage(...))` em nova aba. Nota: "A confirmação do horário é feita pela Marina no WhatsApp."
- Validação: nome ≥ 2 caracteres, telefone com 10–11 dígitos, procedimento obrigatório, data obrigatória. Erros inline.
- Faixa recuada "Sem necessidade de pagamento adiantado" + pill "Cancelamentos com 24h de antecedência" (só se a política for confirmada).
- 3 cards finais: 2 fotos com legenda + card "Dúvidas sobre o procedimento ideal?" com link para o WhatsApp.
- Mobile: os 3 passos empilham; a grade de datas vira rolagem horizontal com `scroll-snap`.

**Fase 2 (futura, fora do escopo):** integrar uma agenda real (Google Calendar, Calendly/Cal.com embed, ou back-end próprio) para mostrar vagas e confirmar automaticamente. A UI da Fase 1 já fica preparada (mesmos componentes de seleção).

## 7. 404

`PageHero` simples: "Página *não encontrada*" + botões "Voltar ao início" e "Agendar horário".
