# Aventura dos Descobridores

Jogo educativo de aventura e exploração para crianças e jovens dos 4 aos 17 anos, em português (com referências a Angola).
Corre no navegador, sem conta, sem anúncios, sem recolha de dados: o progresso fica só no dispositivo (localStorage).

## Estado (versão 0.6)
- Novo na 0.6: perfil 13–17 anos, **Caça aos Bichos** com chefe, e evolução do herói (patentes, XP, capa, escudo).
- Novo na 0.5: **Arena dos Desafios** (zumbis de números, corrida dos números e safari, 30 níveis cada, cenários que mudam). Ver `CHANGELOG.md`.
- Novo na 0.4: **Jardim dos Descobridores** (4–5 anos, sem ler, 4 missões no mundo 3D), três perfis etários, joystick virtual e botão ✋ no telemóvel, câmara mais próxima e emoções da personagem. Ver `CHANGELOG.md` e `docs/game-design.md`.
- Feito: ecrã inicial, avatar, mapa-mundo em 3D, estrelas, inventário, medalhas por região, dificuldade adaptativa (perfis 4–5, 6–8 e 9–12), área dos pais com PIN, modo offline (PWA) e as **quatro regiões**, cada uma com 3 missões:
  - **Reino dos Números**: A Ponte, O Ritmo dos Tambores, A Colheita do Baobá.
  - **Floresta das Palavras**: As Letras Fugitivas, A História Desarrumada, A Lupa dos Erros.
  - **Vale da Ciência**: O Laboratório Verde (plantas, corpo e método científico), Os Animais do Vale (classificar seres vivos), Os Ciclos da Natureza (ordenar etapas).
  - **Cidade das Decisões**: O Orçamento da Aldeia (gerir moedas), Preciso ou Quero? (necessidades, cidadania e cooperação), O Tribunal dos Amigos (conflitos e decisões).
- Desbloqueio em cadeia: cada região abre depois de 2 missões da anterior.
- Por fazer: mais conteúdo por missão, narração por voz gravada, vídeo de apresentação atualizado.

## Como acrescentar uma região
Uma região é definida em `src/missions/regions.ts` (missões, medalha, competências, regra de desbloqueio). Os motores de missão ficam em `src/missions/engines/` (`choice`, `order` e `classify` aceitam bancos de conteúdo por `bank`; `budget` gera orçamentos), os conteúdos em `src/missions/content/`, os geradores em `src/missions/generators*.ts`, e a cena 3D explorável em `src/world3d/maps.ts` (registar em `BUILDERS`).

## Tecnologias
TypeScript + Vite; Three.js (voxels) para o mundo 3D explorável; interface e missões em DOM/SVG (ilustrações originais, sem ficheiros externos); service worker gerado no build; Vitest (unitários) e Playwright (e2e).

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

Documentação: `docs/` (desenho, controlos, arquitetura, investigação), `AGENTS.md` (para agentes), `MASTER_PROMPT.md` e `MASTER_PROMPT_EVOLUTION.md`.
