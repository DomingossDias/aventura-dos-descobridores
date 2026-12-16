import { MissionDef } from '../types';

export const NUMEROS_MISSIONS: MissionDef[] = [
  {
    id: 'numeros-ponte',
    region: 'numeros',
    title: 'A Ponte da Aldeia',
    blurb: 'Calcula as pranchas e constrói a ponte.',
    engine: 'bridge',
    skill: 'numeros.multiplicacao',
    rounds: 4,
    giver: 'Mãe Luzia',
    intro: [
      'Bom dia, pequeno descobridor! O rio cresceu com a chuva e a aldeia ficou dividida.',
      'Preciso de uma ponte nova. Se contares bem as pranchas, o meu martelo é teu!',
    ],
    outro: 'A ponte está pronta! Já podemos atravessar para o mercado. Ficas com o Martelo do Construtor!',
    reward: { item: 'martelo', name: 'Martelo do Construtor' },
  },
  {
    id: 'numeros-tambores',
    region: 'numeros',
    title: 'O Ritmo dos Tambores',
    blurb: 'Descobre o padrão e continua a música.',
    engine: 'sequence',
    skill: 'numeros.padroes',
    rounds: 4,
    giver: 'Mestre Bongo',
    intro: [
      'Ouve só! Os meus tambores perderam o ritmo e já ninguém consegue dançar.',
      'Todos os ritmos têm um padrão escondido. Descobre-o e toca a peça que falta!',
    ],
    outro: 'Que música linda! Toda a aldeia está a dançar. O Tambor Dourado é teu!',
    reward: { item: 'tambor', name: 'Tambor Dourado' },
  },
  {
    id: 'numeros-mercado',
    region: 'numeros',
    title: 'A Colheita do Baobá',
    blurb: 'Reparte as mangas em partes iguais.',
    engine: 'share',
    skill: 'numeros.partilha',
    rounds: 4,
    giver: 'Tio Kito',
    intro: [
      'A colheita foi enorme! Mas as famílias discutem sobre quem fica com mais mangas.',
      'Ajuda-me a partilhar tudo de forma justa: cada cesto deve ficar com o mesmo!',
    ],
    outro: 'Ninguém reclama! Partilhaste tudo com justiça. Ficas com o Cesto de Mangas!',
    reward: { item: 'cesto', name: 'Cesto de Mangas' },
  },
];

export const REGION_MEDAL = { id: 'medalha-numeros', name: 'Medalha do Reino dos Números' };

export function missionById(id: string): MissionDef | undefined {
  return NUMEROS_MISSIONS.find((m) => m.id === id);
}
