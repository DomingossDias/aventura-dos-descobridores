# Aventura dos Descobridores

Jogo educativo de aventura e exploração para crianças dos 6 aos 12 anos, em português (com referências a Angola).
Corre no navegador, sem conta, sem anúncios, sem recolha de dados: o progresso fica só no dispositivo (localStorage).

## Estado (versão 0.1)
- Feito: ecrã inicial, criação de avatar, mapa-mundo, **Reino dos Números** (3 missões: A Ponte, O Ritmo dos Tambores, A Colheita do Baobá), estrelas, inventário, medalha, dificuldade adaptativa (perfis 6–8 e 9–12), área dos pais com PIN, modo offline (PWA).
- Por fazer: Floresta das Palavras, Vale da Ciência, Cidade das Decisões (aparecem bloqueadas no mapa).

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
