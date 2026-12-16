# Aventura dos Descobridores

Jogo educativo de aventura e exploração para crianças dos 6 aos 12 anos, em português (com referências a Angola).
Corre no navegador, sem conta, sem anúncios, sem recolha de dados: o progresso fica só no dispositivo (localStorage).

## Estado (versão 0.2)
- Feito: ecrã inicial, avatar, mapa-mundo, **Reino dos Números** (A Ponte, O Ritmo dos Tambores, A Colheita do Baobá) e **Floresta das Palavras** (As Letras Fugitivas, A História Desarrumada, A Lupa dos Erros), estrelas, inventário, medalhas por região, dificuldade adaptativa (perfis 6–8 e 9–12), área dos pais com PIN, modo offline (PWA).
- A Floresta das Palavras abre depois de 2 missões do Reino dos Números.
- Por fazer: Vale da Ciência e Cidade das Decisões (aparecem no nevoeiro no mapa).

## Como acrescentar uma região
Uma região é definida em `src/missions/regions.ts` (missões, medalha, competências, regra de desbloqueio). Os motores de missão ficam em `src/missions/engines/` (`choice` é genérico: serve para qualquer pergunta de escolha múltipla), os conteúdos em `src/missions/content/`, a arte em `src/art/scenes.ts` e a cena explorável em `src/world/`.

## Tecnologias
TypeScript + Vite; Phaser 3 para o mundo explorável; interface e missões em DOM/SVG (ilustrações originais, sem ficheiros externos); service worker gerado no build; Vitest (unitários) e Playwright (e2e).

## Desenvolvimento
```
npm install
npm run dev          # servidor local
npm test             # testes unitários
npm run build        # tsc + build de produção em dist/
npm run test:e2e     # testes de ponta a ponta (precisa de build; usa npm run preview)
```

## Publicação
GitHub Pages, servido do branch `gh-pages`. Gratuito para repositórios públicos, sem cartão, HTTPS incluído.
Para publicar uma nova versão: `npm run deploy` (corre testes, constrói e envia `dist/` para `gh-pages`).
Opcional: `docs/deploy-github-actions.yml.txt` é um workflow que publica automaticamente a cada push; para o usar, copia-o para `.github/workflows/deploy.yml` (requer `gh auth refresh -s workflow`) e muda a origem do Pages para "GitHub Actions".
Limites do plano gratuito (a confirmar na documentação do GitHub): site até ~1 GB, ~100 GB/mês de tráfego (limite flexível), repositório público.

## Privacidade
Sem contas, sem chat, sem anúncios, sem analytics, sem pedidos a serviços externos (fontes incluídas localmente). A área dos pais é protegida por um PIN guardado apenas no dispositivo.

Prompt original do projeto: `MASTER_PROMPT.md`.
