# Controlos

**Telemóvel/tablet** (`buildTouchControls` em `src/world3d/engine.ts`): joystick à esquerda (base ≥ 96 px, resposta proporcional, seta de direção, multitouch, larga-se ao levantar/cancelar o dedo), botão ✋ de interagir (aparece junto de uma missão ou personagem) e botão ⤒ de saltar à direita. Tocar no chão leva a personagem até lá (`findPath`).
**Computador**: setas/WASD, Enter ou Espaço para interagir, rato para clicar no destino, roda para zoom.
**Câmara**: terceira pessoa próxima, seguimento suave, botões de rodar e de zoom (0.6–1.9×), ajuste automático em ecrãs estreitos.
Testes: `tests/e2e/jardim.spec.ts` e `touch.spec.ts` (viewport 844×390 com toque).
