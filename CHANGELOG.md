# Changelog

## 0.6.0 — 2026-12-17
### Novo
- **Perfil D (13–17 anos)**: equações do 1.º grau, percentagens, potências, primos e quadrados perfeitos; nível inicial mais alto. A área dos pais passa a mostrar e a mudar entre os 4 perfis (corrigido o texto das idades, que estava trocado).
- **Caça aos Bichos** (novo jogo da Arena): bichos com números ou animais/planetas/formas/vogais aproximam-se de ti; tocas para disparar só nos certos. Os animais selvagens e da quinta adormecem com dardos (sem sangue). Em cada 5.º nível aparece o **Rei dos Bichos**: um chefe com barra de vida que só leva dano quando respondes certo a contas (contagem, somas, tabuada, equações…).
- **Evolução do herói**: experiência (XP) ao vencer níveis, 8 patentes (Aprendiz → Mestre dos Descobridores), o herói muda de aspeto (faixa, capa, ombreiras douradas, coroa, aura) e ganha vidas extra e um escudo.
- Botão grande «Jogos de ação» no mapa, nas regiões e no ecrã inicial, mais um aviso da Tuka na primeira vez.

## 0.5.0 — 2026-12-17
### Novo: Arena dos Desafios (jogos de ação com níveis)
- Botão do comando no HUD abre a Arena, com 3 jogos e **30 níveis cada** (desbloqueio nível a nível, 1–3 estrelas por nível, desafio especial a cada 5 níveis).
- **Zumbis de Números**: zumbis com números (ou contas) caminham para ti; tocas só nos certos (pares, ímpares, maiores que, múltiplos, contas com resultado X, primos, quadrados perfeitos). Os zumbis desfazem-se em estrelas, sem violência.
- **Corrida dos Números**: corres por 3 pistas; evitas ou apanhas os números pedidos, e a velocidade aumenta.
- **Safari de Descobertas**: encontrar todos os animais selvagens, da quinta, planetas, formas ou vogais entre distrações em movimento.
- O **cenário muda a cada 3 níveis** (Savana, Floresta, Praia, Deserto, Cidade, Montanha de Gelo, Espaço). Vidas, combos, tremor de ecrã e sons dão emoção; o perfil A (4–5) tem mais vidas, jogo mais lento, regras só com imagem e voz.
- A dificuldade depende da idade: A fica em números fáceis, C chega a primos e quadrados.
- Estrelas da Arena contam no total do HUD. Saves antigos migram sozinhos (campo `arcade`).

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
