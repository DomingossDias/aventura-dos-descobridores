# Desenho do jogo, aprendizagem e faixas etárias

## Visão
Um mundo voxel onde há pessoas para ajudar e problemas para resolver; português, matemática, inglês, ciências e decisões são o que a criança usa para avançar.

## Faixas etárias (`AgeGroup` em `src/core/adaptive.ts`)
| Perfil | Idade | O que joga | Nível inicial |
|---|---|---|---|
| A | 4–5 | Jardim dos Descobridores (sem leitura: voz, ícones, quantidades pequenas) | 1 |
| B | 6–8 | 4 regiões, instruções curtas, ponte em modo prático (pôr pranchas e contar) | 2 |
| C | 9–12 | 4 regiões, mais etapas e estratégia | 3 |

Dificuldade adaptativa por competência (níveis 1–5): 4 certas seguidas sobem, 3 falhas em 4 descem. O perfil A não entra nas outras regiões até um adulto mudar a idade no escudo.

## Regiões e missões
- **Jardim** (A; também B/C): `jardim-cenouras` (contar), `jardim-letras` (letras e sons), `jardim-cores` (cores e formas), `jardim-ingles` (vocabulário com imagem e voz). São missões `world`: decorrem no mapa 3D (`src/world3d/quests.ts`, `critters.ts`), com um pedido, objetos para recolher e entrega à personagem.
- **Números**, **Palavras**, **Ciência**, **Decisões**: 3 missões cada, em motores de DOM (`src/missions/engines/`: bridge, sequence, share, choice, order, classify, budget). Cada região abre após 2 missões da anterior (exceto Jardim).

## Progressão e recompensas
Estrelas por missão, inventário de objetos, medalha por região, competências visíveis na área dos pais. Saves em localStorage, formato v2 (v1 migrado em `src/core/save.ts`).

## Idiomas
Texto em `pt` com `speak(text, 'pt'|'en')` (síntese de voz do navegador). Novos idiomas: acrescentar chaves de conteúdo por língua nos ficheiros de `content/`.
