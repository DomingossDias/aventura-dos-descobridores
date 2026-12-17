# Desenho do jogo, aprendizagem e faixas etárias

## Visão
Um mundo voxel onde há pessoas para ajudar e problemas para resolver; português, matemática, inglês, ciências e decisões são o que a criança usa para avançar.

## Faixas etárias (`AgeGroup` em `src/core/adaptive.ts`)
| Perfil | Idade | O que joga | Nível inicial |
|---|---|---|---|
| A | 4–5 | Jardim dos Descobridores (sem leitura: voz, ícones, quantidades pequenas) | 1 |
| B | 6–8 | 4 regiões, instruções curtas, ponte em modo prático (pôr pranchas e contar) | 2 |
| C | 9–12 | 4 regiões, mais etapas e estratégia | 3 |
| D | 13–17 | Arena com equações, percentagens, potências e chefes mais duros | 4 |

Dificuldade adaptativa por competência (níveis 1–5): 4 certas seguidas sobem, 3 falhas em 4 descem. O perfil A não entra nas outras regiões até um adulto mudar a idade no escudo.

## Regiões e missões
- **Jardim** (A; também B/C): `jardim-cenouras` (contar), `jardim-letras` (letras e sons), `jardim-cores` (cores e formas), `jardim-ingles` (vocabulário com imagem e voz). São missões `world`: decorrem no mapa 3D (`src/world3d/quests.ts`, `critters.ts`), com um pedido, objetos para recolher e entrega à personagem.
- **Números**, **Palavras**, **Ciência**, **Decisões**: 3 missões cada, em motores de DOM (`src/missions/engines/`: bridge, sequence, share, choice, order, classify, budget). Cada região abre após 2 missões da anterior (exceto Jardim).

## Progressão e recompensas
Estrelas por missão, inventário de objetos, medalha por região, competências visíveis na área dos pais. Saves em localStorage, formato v2 (v1 migrado em `src/core/save.ts`).

## Idiomas
Texto em `pt` com `speak(text, 'pt'|'en')` (síntese de voz do navegador). Novos idiomas: acrescentar chaves de conteúdo por língua nos ficheiros de `content/`.

## Arena dos Desafios (0.5)
Jogos de ação em canvas (`src/arcade/`): `levels.ts` (regras e níveis, puro e testado), `arena.ts` (motor), `screens.ts` (menu e fluxo). Modos: zumbis de números, corrida dos números, safari. 30 níveis por modo; cenário novo a cada 3 níveis (`THEMES`); desafio especial a cada 5. Vidas: A=5, B/C=4 (3 a partir do nível 15). Estrelas: 3 sem perder vidas, 2 com uma, 1 com mais. Progresso em `save.arcade[modo] = { best, stars }`. O perfil A só vê imagem e ouve o pedido (a voz do dispositivo lê-o ao abrir cada nível). Nada é violento: os zumbis viram estrelas e os erros tiram corações.

### Caça aos Bichos, chefes e evolução (0.6)
- `bichos`: nos níveis ímpares os bichos trazem números/contas; nos pares são animais, planetas, formas ou vogais (animais: dardos que os adormecem). Tocar dispara; acertar nos amigos tira vidas, e se um bicho certo chegar ao herói também.
- Chefe «Rei dos Bichos» nos níveis múltiplos de 5: vida = 3 + nível/5; perguntas por idade em `questionFor` (A contar, B somas/subtrações, C tabuada, D equações/percentagens/potências); responder errado ou demorar mais de 11 s tira uma vida.
- Evolução: `heroXp` no save. XP = 5 + 10 por estrela nova + 5×nível no primeiro triunfo. Patentes em `RANKS` (limiares 0, 25, 70, 140, 240, 380, 560, 800). Recompensas: patente 2 e 4 → +1 vida; patente 5 → escudo. O aspeto do herói muda nas patentes 1, 2, 4, 6 e 7.
- Caçar animais não é matar: ficam a dormir. Bichos e zumbis desfazem-se em estrelas.
