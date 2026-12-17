# Changelog

## 0.4.0 — 2026-12-17
### Novo
- **Jardim dos Descobridores** para os 4–5 anos, jogável sem saber ler: 4 missões dentro do mundo 3D (As Cenouras do Tito, As Letras Perdidas, As Flores da Abelha, O Amigo Sam), com personagens, pedidos por voz e objetos para recolher.
- Três perfis etários: A (4–5), B (6–8) e C (9–12). Os saves antigos (v1) são migrados (A→B, B→C).
- Joystick virtual (canto inferior esquerdo), botão ✋ de interagir e botão de saltar no telemóvel; tocar no chão move a personagem.
- Câmara mais próxima, com zoom e rotação; personagem com emoções (alegria, surpresa, curiosidade, tristeza ligeira, celebração).
### Alterado
- Níveis iniciais da dificuldade adaptativa: A=1, B=2, C=3.
- Perfil A só tem o Jardim; as outras regiões abrem quando um adulto muda a idade no escudo.
- No ecrã de toque a dica «Toca aqui para entrar» foi substituída pelo botão ✋.
### Testes
- 37 unitários e 15 e2e (`npm run build` e depois `npx playwright test --workers=1`).

## 0.3.0
- Vale da Ciência e Cidade das Decisões; mundo 3D com Three.js.
## 0.2.0
- Floresta das Palavras e registo de regiões.
## 0.1.0
- Reino dos Números, avatar, área dos pais, PWA offline.
