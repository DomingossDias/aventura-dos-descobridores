# Instruções para agentes

Jogo educativo web (Vite + TypeScript + Three.js; interface e missões em DOM). Português de Angola como língua principal, inglês introduzido por imagem e voz. Visão e requisitos: `MASTER_PROMPT.md` e `MASTER_PROMPT_EVOLUTION.md`; desenho em `docs/`.

## Princípios a respeitar
- **Aprender a jogar**: a aprendizagem é consequência de explorar, ajudar personagens e resolver problemas, não de exercícios soltos.
- **Faixas etárias**: A 4–5 (sem leitura: imagem, voz, gestos), B 6–8, C 9–12. Todo o conteúdo novo tem de funcionar no perfil A sem texto obrigatório. Ver `docs/game-design.md`.
- **Identidade visual**: voxel próprio, cores alegres, personagens expressivas. Nunca usar recursos de Minecraft ou de terceiros.
- **Mobile primeiro**: tudo jogável com joystick + botões (alvos ≥ 48 px); nada pode exigir teclado. Ver `docs/mobile-controls.md`.
- **Segurança infantil**: sem contas, chat, anúncios, analytics nem pedidos externos; dados só em localStorage; área dos pais com PIN.
- **Conteúdo educativo** escrito e verificado por pessoas; não gerar perguntas automaticamente sem validação.

## Prática
- `npm run build` antes de `npx playwright test --workers=1` (usa o preview de `dist`; WebGL em paralelo falha).
- Qualidade mínima antes de commit: `npx tsc --noEmit`, `npx vitest run`, e2e.
- Nos e2e, abrir locais com `.travel-btn` (os `.world-label` 3D duplicam nomes). `?debug3d` afasta a câmara.
- Nova região: `src/missions/regions.ts` + `src/missions/content/` + mapa em `src/world3d/maps.ts` (`BUILDERS`).
- Git: commits com a identidade do proprietário (`git config user.name/email`), mensagens claras, sem assinaturas de ferramentas de IA nem `Co-authored-by`. Não reescrever histórico publicado, não fazer merge nem deploy sem autorização.
- Versão: SemVer em `package.json` + `CHANGELOG.md`.
