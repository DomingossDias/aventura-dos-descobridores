import { MissionDef } from '../types';

/**
 * Jardim dos Descobridores: missões jogadas DENTRO do mundo 3D (engine «world»).
 * Pensadas para quem ainda não lê (perfil A): a criança vê o objetivo em imagens, ouve a voz,
 * apanha objetos andando pelo jardim e entrega-os à personagem. Os perfis B e C jogam as mesmas
 * missões com objetivos mais exigentes (ver generatorsJardim.ts).
 */
export const JARDIM_MISSIONS: MissionDef[] = [
  {
    id: 'jardim-cenouras',
    region: 'jardim',
    title: 'As Cenouras do Tito',
    blurb: 'Ajuda o coelho a apanhar as cenouras.',
    engine: 'world',
    skill: 'jardim.contagem',
    rounds: 1,
    giver: 'Tito',
    intro: ['Olá! Eu sou o Tito, o coelho.', 'Estou com muita fome! Podes apanhar cenouras para mim?'],
    outro: 'Que delícia! Obrigado, amigo! Agora a minha horta vai crescer muito bonita.',
    reward: { item: 'cenoura', name: 'Cenoura Dourada' },
  },
  {
    id: 'jardim-letras',
    region: 'jardim',
    title: 'As Letras Perdidas',
    blurb: 'Encontra as letras que o vento espalhou pelo jardim.',
    engine: 'world',
    skill: 'jardim.letras',
    rounds: 1,
    giver: 'Avó Nzinga',
    intro: ['Bom dia, pequenino! Eu sou a Avó Nzinga.', 'O vento levou as letras da minha aldeia. Ajudas-me a encontrá-las?'],
    outro: 'Obrigada! As letras voltaram para o seu lugar. A aldeia já pode ler outra vez!',
    reward: { item: 'letra', name: 'Letra Mágica' },
  },
  {
    id: 'jardim-cores',
    region: 'jardim',
    title: 'As Flores da Abelha',
    blurb: 'Descobre as flores e as formas das cores certas.',
    engine: 'world',
    skill: 'jardim.cores',
    rounds: 1,
    giver: 'Zumbi',
    intro: ['Zzz! Eu sou a Zumbi, a abelha.', 'Preciso de flores muito especiais para fazer o meu mel. Procuras comigo?'],
    outro: 'Zzz, que lindo! Com estas flores o meu mel vai ficar docinho. Obrigada!',
    reward: { item: 'mel', name: 'Pote de Mel' },
  },
  {
    id: 'jardim-ingles',
    region: 'jardim',
    title: 'O Amigo Sam',
    blurb: 'Ajuda o Sam, que fala inglês, a encontrar o que pede.',
    engine: 'world',
    skill: 'jardim.ingles',
    rounds: 1,
    giver: 'Sam',
    intro: ['Olá! Eu sou o Sam e vim de muito longe.', 'Eu falo inglês! Vou pedir-te coisas. Ouve com atenção e procura!'],
    outro: 'Thank you! Obrigado! Agora o Sam já tem tudo o que precisava e fez um amigo novo.',
    reward: { item: 'bandeira', name: 'Bandeira da Amizade' },
  },
];

export const JARDIM_MEDAL = { id: 'medalha-jardim', name: 'Medalha do Jardim dos Descobridores' };
