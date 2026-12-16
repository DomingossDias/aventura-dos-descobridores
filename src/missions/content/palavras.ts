import { MissionDef } from '../types';

export const PALAVRAS_MISSIONS: MissionDef[] = [
  {
    id: 'palavras-silabas',
    region: 'palavras',
    title: 'As Letras Fugitivas',
    blurb: 'Junta as sílabas e forma palavras.',
    engine: 'syllables',
    skill: 'palavras.silabas',
    rounds: 4,
    giver: 'Avó Nzinga',
    intro: [
      'Bem-vindo à Floresta das Palavras, pequeno descobridor! Eu sou a Avó Nzinga, guardiã dos livros.',
      'Um vento travesso soprou e as palavras do meu livro partiram-se em sílabas. Lê as pistas e junta os pedacinhos pela ordem certa!',
    ],
    outro: 'Que bonito! Todas as palavras voltaram para o livro. Podes ficar com o Livro Mágico!',
    reward: { item: 'livro', name: 'Livro Mágico' },
  },
  {
    id: 'palavras-historia',
    region: 'palavras',
    title: 'A História Desarrumada',
    blurb: 'Ordena as frases e conta a história certa.',
    engine: 'order',
    skill: 'palavras.historia',
    rounds: 4,
    giver: 'Kiala',
    intro: [
      'Olá! Eu sou a Kiala e adoro contar histórias à volta da fogueira.',
      'Mas o vento misturou as minhas frases e agora ninguém percebe nada! Ajuda-me a pô-las pela ordem em que as coisas acontecem.',
    ],
    outro: 'Agora sim! A fogueira está acesa e as histórias estão arrumadas. Esta Pena de Escrita é tua!',
    reward: { item: 'pena', name: 'Pena de Escrita' },
  },
  {
    id: 'palavras-erros',
    region: 'palavras',
    title: 'A Lupa dos Erros',
    blurb: 'Descobre os erros e escolhe a resposta certa.',
    engine: 'choice',
    skill: 'palavras.ortografia',
    rounds: 4,
    giver: 'Tio Lemba',
    bank: 'ortografia',
    intro: [
      'Psst! Eu sou o Tio Lemba, o detetive da floresta. Alguém trocou letras nas placas e as palavras estão cheias de erros.',
      'Pega nesta lupa e descobre qual é a palavra, ou a frase, que está certa. Um bom detetive pensa com calma!',
    ],
    outro: 'Caso resolvido! Todas as placas estão certinhas. Ficas com a Lupa dos Detetives!',
    reward: { item: 'lupa', name: 'Lupa dos Detetives' },
  },
];

export const PALAVRAS_MEDAL = { id: 'medalha-palavras', name: 'Medalha da Floresta das Palavras' };
