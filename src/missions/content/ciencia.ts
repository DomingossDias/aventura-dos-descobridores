import { MissionDef } from '../types';

export const CIENCIA_MISSIONS: MissionDef[] = [
  {
    id: 'ciencia-plantas',
    region: 'ciencia',
    title: 'O Laboratório Verde',
    blurb: 'Descobre como vivem as plantas e testa ideias.',
    engine: 'choice',
    bank: 'ciencia',
    skill: 'ciencia.natureza',
    rounds: 4,
    giver: 'Dra. Teca',
    intro: [
      'Bem-vindo ao Vale da Ciência! Eu sou a Dra. Teca, e estudo as plantas e a natureza.',
      'Uma parte da floresta está a ficar sem folhas e ninguém sabe porquê. Vamos investigar como pensam os cientistas: primeiro perguntamos, depois testamos.',
    ],
    outro: 'Boa investigação! Já sabes o que as plantas precisam para viver. Ficas com um Broto Mágico!',
    reward: { item: 'broto', name: 'Broto Mágico' },
  },
  {
    id: 'ciencia-animais',
    region: 'ciencia',
    title: 'Os Animais do Vale',
    blurb: 'Arruma os seres vivos nos grupos certos.',
    engine: 'classify',
    bank: 'animais',
    skill: 'ciencia.animais',
    rounds: 3,
    giver: 'Guarda Bento',
    intro: [
      'Olá! Eu sou o Guarda Bento e cuido dos animais do vale.',
      'Os meus cartões caíram todos ao chão e estão misturados! Um bom cientista observa e agrupa os seres vivos. Ajudas-me a arrumá-los?',
    ],
    outro: 'Tudo arrumado! Observaste muito bem. Estes Binóculos do Explorador são teus!',
    reward: { item: 'binoculos', name: 'Binóculos do Explorador' },
  },
  {
    id: 'ciencia-ciclos',
    region: 'ciencia',
    title: 'Os Ciclos da Natureza',
    blurb: 'Põe os passos de uma experiência ou de um ciclo na ordem certa.',
    engine: 'order',
    bank: 'ciclos',
    skill: 'ciencia.ciclos',
    rounds: 4,
    giver: 'Prof. Zito',
    intro: [
      'Bom dia, jovem cientista! Eu sou o Professor Zito.',
      'Na natureza, muitas coisas acontecem por etapas: a chuva, as sementes, os animais… Mas o meu caderno de notas ficou todo baralhado. Ajuda-me a pôr os passos pela ordem!',
    ],
    outro: 'Fantástico! O caderno está arrumado. Fica com este Frasco de Cientista!',
    reward: { item: 'frasco', name: 'Frasco de Cientista' },
  },
];

export const CIENCIA_MEDAL = { id: 'medalha-ciencia', name: 'Medalha do Vale da Ciência' };
