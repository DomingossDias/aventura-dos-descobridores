# Arquitetura

- `src/main.ts` — arranque, ecrãs, ligação mundo/missões.
- `src/core/` — `store` (estado), `save` (localStorage, migração), `adaptive` (dificuldade), `rng`.
- `src/world3d/` — `engine` (Three.js: câmara, controlos, HUD), `land` (grelha e caminhos), `maps` (cenários por região), `avatar3d` (personagem e emoções), `critters` (animais/NPCs), `quests` (missões dentro do mundo), `voxels`.
- `src/missions/` — `regions` (registo e desbloqueio), `content/` (conteúdo por região), `generators*.ts` (geração por nível/idade), `engines/` (motores DOM), `runner`/`shell`.
- `src/ui/`, `src/art/`, `src/audio/` — interface, ilustrações SVG originais, som e voz.
- Testes: `tests/unit` (Vitest), `tests/e2e` (Playwright). Scripts de verificação em `scripts/`.
Investigação pedagógica e técnica: `docs/research-and-references.md`.
