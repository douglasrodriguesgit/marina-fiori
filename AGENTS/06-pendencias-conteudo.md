# 06: Pendências de conteúdo (confirmar com a cliente)

Os mockups foram gerados com textos e números de exemplo. Vários **conflitam** com o site atual ou entre si.
Regra: **nada desta lista entra no site sem confirmação.** Enquanto estiver pendente, o componente omite o elemento.

## Conflitos com o site atual

| Item | Site atual | Mockups | Ação |
|------|-----------|---------|------|
| Endereço | Rua Professor Flávio Wusterberg, 1086, Campinas-SP (atualizado no commit `e7aeb8c`) | Rua Maria Monteiro, Cambuí, Ed. Jardim Botânico, Sala 42, CEP 13025-151 | **Resolvido em 27/11/2026**: `site.js` passou a usar o endereço do mockup (Rua Maria Monteiro, Cambuí). Falta o número do prédio |
| Bairro | (não informado) | "Cambuí" em vários títulos ("O refúgio de cuidado no Cambuí") | Confirmar; trocar por "Campinas" se não for Cambuí |
| Horários | Seg–Sex 08–18h · Sáb–Dom 08–12h · Feriados fechado | Ter–Sex 09–19h · Sáb 09–17h · Dom–Seg fechado | Confirmar. A grade de datas do agendamento depende disso |
| Redes | WhatsApp, TikTok, Instagram (sem URLs) | Instagram, Pinterest | Pedir as URLs reais de cada rede |
| Logo | `brand.svg` / `brandLight.svg` | Lettering "Marina Fiori" Bodoni itálico + "ATELIER & NAIL ART" | Confirmar se o lettering substitui o logo |
| Nome da marca | "Marina Fiori - Nail Designer" | "Atelier Marina Fiori" | Confirmar o uso de "Atelier" |

## Números (os mockups são inconsistentes entre si)

| Métrica | Valores nos mockups | Precisa |
|---------|---------------------|---------|
| Anos de experiência | 08+, 8+ | Site atual diz 8 anos. Confirmar se atualiza (o texto é de 2024) |
| Atendimentos / mãos cuidadas | 2.4k, 1.5k, +1.500 | **Um** número real |
| Avaliação média | 4.9, 5.0 "Google Reviews" | Existe perfil no Google? Nota e link |
| Material esterilizado | 100% | Confirmar o processo (autoclave?) |

## Afirmações que exigem comprovação

- "Master Nails Certificada" (formação)
- "Certificada pela Vigilância Sanitária"
- "Biossegurança hospitalar / autoclave / teste químico / envelopes individuais"
- "Produtos importados livres de tolueno", "materiais hipoalergênicos"
- "Garantia de 7 dias: ajustes e retoques sem custo"
- "Cancelamentos com 24h de antecedência"
- "Sem pagamento adiantado; PIX, cartão ou dinheiro"
- "Chá botânico & café cortesia", "chá de boas-vindas", "sala privativa"
- "Cutilagem russa com brocas de diamante"
- "Durabilidade 28+ dias", "até 30 dias"
- "Atendimento 1 a 1", "vagas limitadas por dia"

## Dados de serviço

Para cada serviço (Extensão em gel R$ 90 · Fibra de vidro R$ 120 · Blindagem R$ 130):
- [ ] Preços continuam valendo?
- [ ] Duração aproximada (mockup: 2h00 / 2h30 / 1h45)
- [ ] Durabilidade, perfil indicado e intervalo de manutenção (tabela comparativa)
- [ ] Qual é o "mais pedido"?
- [ ] Há outros serviços (manutenção, esmaltação em gel, nail art)? Uma cliente menciona "esmaltação em gel" nos depoimentos.

## Depoimentos

- [ ] Os 9 depoimentos atuais são reais e autorizados (nome + foto)?
- [ ] Serviço feito e tempo como cliente de cada uma (para o eyebrow e o rodapé do card); se não houver, o card fica sem esses campos.
- [ ] As fotos `testimony-*.jpg` são das próprias clientes?

## Portfólio

- [ ] Categorias de filtro desejadas.
- [ ] Para cada foto: categoria e, se quiser, título e descrição.
- [ ] As fotos de `portfolio/center|left|right/` entram no novo portfólio?

## Fotos que faltam

O layout novo pede fotos que hoje não existem no repositório:
- Mãos com o trabalho para o hero da Home (4:5, alta resolução)
- Retrato novo da Marina (4:5); o atual está em SVG pesado
- Ambiente do atelier (para "O refúgio", Depoimentos e Agendar)
- Detalhes de acabamento (macro, 1:1)

Sem essas fotos, as seções que dependem delas viram versões só com texto/ícones, conforme `04-paginas.md`.

## FAQ

Perguntas sugeridas pelo mockup (respostas com a cliente):
1. O procedimento danifica minhas unhas naturais?
2. Como funciona a manutenção periódica?
3. Quais as formas de pagamento aceitas?
