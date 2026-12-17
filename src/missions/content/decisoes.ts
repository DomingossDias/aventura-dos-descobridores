import { MissionDef } from '../types';

export const DECISOES_MISSIONS: MissionDef[] = [
  {
    id: 'decisoes-orcamento',
    region: 'decisoes',
    title: 'O Orçamento da Aldeia',
    blurb: 'Gasta as moedas com cabeça: primeiro o essencial.',
    engine: 'budget',
    skill: 'decisoes.orcamento',
    rounds: 3,
    giver: 'Chefe Mateus',
    intro: [
      'Bem-vindo à Cidade das Decisões! Eu sou o Chefe Mateus.',
      'A aldeia recebeu algumas moedas, mas não chegam para tudo. Quem decide bem pensa primeiro no que é preciso e só depois nos extras. Ajudas-me a escolher?',
    ],
    outro: 'Excelente! Com um bom orçamento, ninguém fica a perder. Esta Moeda de Ouro é para ti!',
    reward: { item: 'moeda', name: 'Moeda de Ouro' },
  },
  {
    id: 'decisoes-necessidades',
    region: 'decisoes',
    title: 'Preciso ou Quero?',
    blurb: 'Separa necessidades de desejos e bons gestos de maus gestos.',
    engine: 'classify',
    bank: 'cidadania',
    skill: 'decisoes.necessidades',
    rounds: 3,
    giver: 'Dona Esperança',
    intro: [
      'Olá, querido! Eu sou a Dona Esperança e tenho uma loja no mercado.',
      'Todos os dias as pessoas têm de escolher: o que é preciso, o que é só um desejo, e o que ajuda a cidade. Vamos arrumar estes cartões nos grupos certos?',
    ],
    outro: 'Muito bem! Saber escolher é uma grande sabedoria. Ficas com o Mealheiro!',
    reward: { item: 'mealheiro', name: 'Mealheiro' },
  },
  {
    id: 'decisoes-conflitos',
    region: 'decisoes',
    title: 'O Tribunal dos Amigos',
    blurb: 'Resolve conflitos e toma boas decisões.',
    engine: 'choice',
    bank: 'conflitos',
    skill: 'decisoes.conviver',
    rounds: 4,
    giver: 'Juíza Amélia',
    intro: [
      'Muito prazer! Sou a Juíza Amélia e ajudo a resolver zangas na cidade.',
      'Cada decisão tem consequências. Vou contar-te situações difíceis e tu escolhes a melhor maneira de agir, com respeito e justiça.',
    ],
    outro: 'Que sabedoria! Sabes ouvir, cooperar e decidir. Ficas com o Coração da Amizade!',
    reward: { item: 'coracao', name: 'Coração da Amizade' },
  },
];

export const DECISOES_MEDAL = { id: 'medalha-decisoes', name: 'Medalha da Cidade das Decisões' };
