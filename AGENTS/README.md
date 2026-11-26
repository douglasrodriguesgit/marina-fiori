# Documentação do redesign: Atelier Marina Fiori

Esta pasta guarda o que existe hoje no front-end e o que precisa mudar para chegar ao novo layout "Warm Editorial Minimalism".
Quem for implementar (pessoa ou agente) deve ler os arquivos **nesta ordem**:

| # | Arquivo | Conteúdo |
|---|---------|----------|
| 1 | [01-estado-atual.md](01-estado-atual.md) | Mapa do projeto atual: stack, rotas, componentes, estilos, assets e problemas encontrados |
| 2 | [02-design-tokens.md](02-design-tokens.md) | Paleta, tipografia, espaçamento, raios e sombras **conciliados** (o `DESIGN.md` tem duas paletas que não batem; aqui está a decisão) |
| 3 | [03-arquitetura-alvo.md](03-arquitetura-alvo.md) | Nova estrutura de pastas, componentes de UI reutilizáveis, rotas e arquivos de dados |
| 4 | [04-paginas.md](04-paginas.md) | Especificação de cada página, seção por seção, com os ajustes de harmonização feitos sobre as referências |
| 5 | [05-plano-de-migracao.md](05-plano-de-migracao.md) | Ordem de execução em fases, com checklist e critério de pronto |
| 6 | [06-pendencias-conteudo.md](06-pendencias-conteudo.md) | Dados que aparecem nos mockups mas **não foram confirmados** pela cliente (endereço, horários, números, certificações) |

## Fontes de referência

- `DESIGN.md`: direção visual e tokens originais (ver conciliação em `02-design-tokens.md`)
- `imagens_layout/`: mockups das 6 telas: `descricao.png` (Home), `sobre-min.png`, `portfolio.png`, `depoimentos.png`, `precos.png`, `agendamento.png`

## Decisões principais (resumo)

1. **Manter a stack**: Vite + React 18 + CSS Modules + React Router (`HashRouter`, por causa do GitHub Pages). Sem Tailwind: os tokens viram CSS custom properties em `src/styles/tokens.css`.
2. **Uma fonte de verdade para as cores**: os tokens YAML do `DESIGN.md` (sage `#535F4F`) batem com os mockups. Os hex citados no texto do `DESIGN.md` (`#6E7B69` etc.) viram tons de apoio. Detalhes em `02-design-tokens.md`.
3. **Conteúdo separado do JSX**: serviços, depoimentos, portfólio, horários e contato passam a viver em `src/data/*.js`. Hoje estão espalhados e repetidos nos componentes.
4. **Agendamento sem back-end**: a página de agendamento monta uma mensagem pronta e abre o WhatsApp (`wa.me/?text=`). O mockup mostra "vagas" e "horário agendado", mas isso exige agenda real. Fica para uma fase 2, se houver back-end.
5. **Ícone de usuário do header removido**: não existe login. No lugar entra o CTA "Agendar" (pill sage).
6. **Nada de dado inventado**: números como "2.4k mãos cuidadas", "5.0 Google Reviews" e "Master Nails Certificada" só entram no site depois que a cliente confirmar (lista em `06-pendencias-conteudo.md`).
