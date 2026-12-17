/** Bancos de conteúdo do Vale da Ciência (plantas, corpo, animais, fenómenos e método científico). */
import type { ChoiceItem } from './palavras-data';
import type { StoryItem } from './palavras-data';

export interface SortTopic {
  id: string;
  title: string;
  prompt: string;
  groups: [string, string];
  /** nível mínimo (da competência) a partir do qual o tema aparece */
  minLevel: number;
  a: string[];
  b: string[];
  hint: string;
}

const c = (level: ChoiceItem['level'], prompt: string, right: string, wrong: [string, string], hint: string): ChoiceItem => ({ level, prompt, right, wrong, hint });

export const CIENCIA_CHOICES: ChoiceItem[] = [
  // nível 1
  c(1, 'O que precisam as plantas para crescer?', 'Água, luz e terra', ['Só doces', 'Só barulho'], 'Pensa no que fazes quando cuidas de uma planta.'),
  c(1, 'Qual destes seres vivos é uma planta?', 'A mandioca', ['A galinha', 'A pedra'], 'As plantas nascem da terra e têm raízes.'),
  c(1, 'Que parte da planta fica debaixo da terra?', 'A raiz', ['A flor', 'A folha'], 'É a parte que segura a planta ao chão.'),
  c(1, 'Com que parte do corpo ouvimos os sons?', 'Com as orelhas', ['Com os pés', 'Com o nariz'], 'Ficam dos dois lados da cabeça.'),
  c(1, 'De onde vem a luz do dia?', 'Do Sol', ['Da Lua', 'Das nuvens'], 'É uma grande estrela que aquece a Terra.'),
  c(1, 'O que cai das nuvens quando chove?', 'Água', ['Areia', 'Folhas'], 'Enche os rios e rega as plantas.'),
  c(1, 'Qual destes animais vive na água?', 'O peixe', ['A vaca', 'O galo'], 'Respira com guelras e tem barbatanas.'),
  c(1, 'Com que parte do corpo sentimos os cheiros?', 'Com o nariz', ['Com a mão', 'Com o joelho'], 'Fica no meio da cara, por cima da boca.'),
  // nível 2
  c(2, 'Para que serve a raiz da planta?', 'Para beber água da terra', ['Para cantar', 'Para cheirar bem'], 'Está debaixo da terra, onde há água.'),
  c(2, 'Duas plantas iguais: uma fica ao sol, outra num armário escuro. O que vai acontecer?', 'A do armário fica fraca e amarela', ['As duas ficam iguais', 'A do armário fica mais bonita'], 'As plantas precisam de luz para ficarem fortes.'),
  c(2, 'O que faz o coração no corpo?', 'Bombeia o sangue', ['Digere a comida', 'Ajuda a ver'], 'Bate sem parar: pum-pum, pum-pum.'),
  c(2, 'Qual destes animais tem penas?', 'A galinha', ['O gato', 'O peixe'], 'É uma ave e põe ovos.'),
  c(2, 'O que acontece à água quando a pomos no congelador?', 'Transforma-se em gelo', ['Transforma-se em areia', 'Fica sempre igual'], 'No frio muito forte, a água fica dura.'),
  c(2, 'Que sentido usamos para provar uma fruta?', 'O paladar', ['A audição', 'A visão'], 'Sentimos o sabor com a língua.'),
  c(2, 'Quando chove e há sol ao mesmo tempo, pode aparecer...', 'Um arco-íris', ['Um trovão', 'Uma estrela'], 'Tem muitas cores: vermelho, laranja, amarelo, verde...'),
  c(2, 'O que respiramos para viver?', 'Ar', ['Areia', 'Fumo'], 'Entra pelo nariz e vai aos pulmões.'),
  // nível 3
  c(3, 'Quais são as partes principais de uma planta?', 'Raiz, caule, folhas e flor', ['Cabeça, tronco e pernas', 'Asas, bico e penas'], 'Uma planta não tem cabeça nem asas.'),
  c(3, 'Para que servem as folhas?', 'Captam a luz do Sol para a planta fazer o seu alimento', ['Prendem a planta à terra', 'Servem só para enfeitar'], 'É nas folhas que a luz é aproveitada.'),
  c(3, 'Qual destes animais é um mamífero?', 'O elefante', ['O crocodilo', 'O pardal'], 'Os mamíferos bebem leite da mãe quando são bebés.'),
  c(3, 'O que acontece a uma planta que nunca é regada?', 'Murcha e seca', ['Cresce mais depressa', 'Fica cheia de flores'], 'Sem água, a planta não consegue viver.'),
  c(3, 'Para que servem os ossos do corpo?', 'Seguram e protegem o corpo', ['Fazem a comida', 'Aquecem a casa'], 'Sem eles, o corpo seria mole como uma minhoca.'),
  c(3, 'Um cientista faz uma hipótese. O que é isso?', 'Uma ideia sobre o que vai acontecer, que depois testa', ['Uma resposta que ninguém pode testar', 'Um erro que se esconde'], 'Primeiro pensa-se no que pode acontecer, depois testa-se.'),
  c(3, 'Qual destes seres vivos faz o seu próprio alimento?', 'A planta', ['O leão', 'O cão'], 'Usa a luz do Sol, água e ar.'),
  c(3, 'Em que estado está a água no vapor da panela a ferver?', 'Gasoso', ['Sólido', 'Líquido'], 'O vapor sobe e mistura-se no ar.'),
  // nível 4
  c(4, 'O que é a fotossíntese?', 'Quando a planta usa luz, água e ar para fazer o seu alimento', ['Quando a planta dorme à noite', 'Quando a planta perde as folhas'], 'Acontece nas folhas, quando há luz.'),
  c(4, 'Porque há dia e noite?', 'Porque a Terra gira sobre si mesma', ['Porque o Sol se apaga à noite', 'Porque a Lua tapa o Sol'], 'A Terra dá uma volta completa em 24 horas.'),
  c(4, 'O que faz o estômago?', 'Mistura e digere a comida', ['Bombeia o sangue', 'Filtra o ar que respiramos'], 'A comida desce até lá depois de mastigada.'),
  c(4, 'Quem faz a polinização das flores?', 'As abelhas e outros insetos', ['As minhocas', 'Os peixes'], 'Passam de flor em flor à procura de néctar.'),
  c(4, 'Queres testar se o sal se dissolve mais depressa em água quente. O que deves manter igual nos dois copos?', 'A quantidade de sal e de água', ['A temperatura da água', 'O resultado'], 'Num teste justo, só uma coisa muda.'),
  c(4, 'Para que servem os pulmões?', 'Para respirar: levam o ar ao corpo', ['Para pensar e lembrar', 'Para mexer os braços'], 'Enchem-se de ar quando inspiramos.'),
  c(4, 'Uma cadeia alimentar começa sempre com...', 'Uma planta', ['Um leão', 'Um abutre'], 'Os animais comem plantas, ou animais que comeram plantas.'),
  c(4, 'Se desaparecerem todas as plantas de uma lagoa, o que acontece aos animais?', 'Ficam sem alimento e sem oxigénio', ['Nada acontece', 'Ficam mais felizes'], 'As plantas são o início da cadeia alimentar.'),
  // nível 5
  c(5, 'Uma floresta está a perder a vegetação. O que ajuda mais a recuperá-la?', 'Plantar árvores e proteger a água', ['Cortar mais árvores', 'Deitar lixo no chão'], 'Pensa no que as plantas precisam para crescer.'),
  c(5, 'Uma planta num vaso, junto à janela, cresce inclinada. O que podemos concluir?', 'As plantas crescem em direção à luz', ['As plantas gostam de janelas', 'As plantas crescem sempre para a esquerda'], 'Do outro lado da janela há luz do Sol.'),
  c(5, 'Porque é que a água dos rios chega ao mar e depois volta a cair em chuva?', 'Por causa do ciclo da água', ['Por causa dos peixes', 'Por causa dos barcos'], 'A água evapora, forma nuvens e volta a cair.'),
  c(5, 'Qual é a ordem certa numa cadeia alimentar?', 'Capim → gazela → leão', ['Leão → gazela → capim', 'Gazela → capim → leão'], 'A energia começa na planta e passa de quem é comido para quem come.'),
  c(5, 'Uma experiência dá um resultado diferente do que esperavas. O que faz um bom cientista?', 'Regista o resultado e pensa porquê', ['Esconde o resultado', 'Muda o resultado para ficar igual'], 'Os erros também ensinam.'),
  c(5, 'O sangue percorre o corpo para levar...', 'Oxigénio e alimento a todas as partes', ['Só água fria', 'Apenas ar quente'], 'Todas as partes do corpo precisam de energia.'),
  c(5, 'Qual destes é um exemplo de energia que não se gasta?', 'A luz do Sol', ['O carvão', 'O petróleo'], 'O Sol brilha todos os dias.'),
  c(5, 'Porque são importantes as florestas e os mangais?', 'Dão abrigo a animais e limpam o ar', ['Servem só para dar sombra', 'Não servem para nada'], 'Muitos seres vivos dependem deles.'),
];

/** Ciclos e processos (já pela ordem certa) para o motor «order». */
export const CICLOS: StoryItem[] = [
  { id: 'gelo', title: 'O gelo que derrete', lines: ['Pomos água no congelador.', 'A água fica dura e vira gelo.', 'Ao sol, o gelo derrete e volta a ser água.'] },
  { id: 'girino', title: 'A rã e o girino', lines: ['A rã põe ovos na lagoa.', 'Dos ovos nascem girinos com cauda.', 'Os girinos crescem e transformam-se em rãs.'] },
  { id: 'semente', title: 'A semente', lines: ['Põe-se a semente na terra.', 'Com água, a semente cria raízes.', 'Nasce uma pequena planta.'] },
  { id: 'mandioca', title: 'A farinha de mandioca', lines: ['Arranca-se a mandioca da terra.', 'Descasca-se e rala-se a mandioca.', 'Seca-se e fica a farinha.'] },
  { id: 'dia', title: 'O dia', lines: ['De manhã, o Sol nasce.', 'Ao meio-dia, o Sol está bem alto.', 'À tarde, o Sol põe-se e chega a noite.'] },

  { id: 'agua4', title: 'A chuva', lines: ['O Sol aquece a água do mar e dos rios.', 'A água sobe para o céu em vapor.', 'O vapor arrefece e forma nuvens.', 'As nuvens deixam cair a chuva.'] },
  { id: 'galinha', title: 'A galinha e os ovos', lines: ['A galinha põe ovos e senta-se sobre eles.', 'Passadas três semanas, os ovos abrem.', 'Saem pintainhos pequeninos.', 'Os pintainhos crescem e tornam-se galinhas.'] },
  { id: 'digestao', title: 'A comida no corpo', lines: ['Mastigamos a comida na boca.', 'A comida desce até ao estômago.', 'No estômago, a comida é digerida.', 'O corpo aproveita a energia e deita fora o resto.'] },
  { id: 'feijao', title: 'A experiência do feijão', lines: ['Colocamos um feijão em algodão húmido.', 'Pomos o copo junto à janela.', 'Passados dias, aparece uma raiz.', 'Mais tarde, surge um caule verde.'] },
  { id: 'metodo4', title: 'Como trabalha um cientista', lines: ['Faz uma pergunta.', 'Pensa numa hipótese.', 'Faz a experiência e observa.', 'Regista e tira conclusões.'] },

  { id: 'agua5', title: 'O ciclo da água', lines: ['O Sol aquece a água dos rios e do mar.', 'A água evapora e sobe para o céu.', 'O vapor arrefece e forma nuvens.', 'As nuvens deixam cair chuva.', 'A chuva enche os rios, que voltam ao mar.'] },
  { id: 'arvore', title: 'Da semente à árvore', lines: ['A semente cai no solo.', 'Com água e calor, a semente germina.', 'Cresce uma plantinha pequenina.', 'A planta cresce e transforma-se numa árvore.', 'A árvore dá frutos com novas sementes.'] },
  { id: 'cadeia', title: 'Uma cadeia alimentar', lines: ['O capim cresce com a luz do Sol.', 'A gazela come o capim.', 'O leão apanha a gazela.', 'Quando o leão morre, o seu corpo volta à terra.', 'A terra fica mais rica e o capim cresce melhor.'] },
  { id: 'luz', title: 'As plantas precisam de luz?', lines: ['Perguntamos: as plantas precisam de luz?', 'Pomos uma planta ao sol e outra no escuro.', 'Regamos as duas com a mesma quantidade de água.', 'Observamos as plantas durante uma semana.', 'Concluímos que a planta sem luz ficou fraca.'] },
  { id: 'rio', title: 'Do rio ao copo', lines: ['A chuva enche o rio.', 'A água é limpa numa estação de tratamento.', 'A água segue por canos até à cidade.', 'Abrimos a torneira.', 'A água limpa enche o copo.'] },
];

export const SORT_TOPICS: SortTopic[] = [
  {
    id: 'vivo', title: 'Ser vivo ou coisa sem vida?', prompt: 'Toca no grupo certo para cada coisa.', groups: ['Ser vivo 🌱', 'Sem vida 🪨'], minLevel: 1,
    a: ['🌳 Árvore', '🐜 Formiga', '🐟 Peixe', '🌼 Flor', '🧒 Criança', '🐓 Galo'],
    b: ['🪨 Pedra', '⚽ Bola', '🪑 Cadeira', '📱 Telefone', '🏖️ Areia', '🚲 Bicicleta'],
    hint: 'Os seres vivos nascem, crescem, comem ou bebem e têm filhos.',
  },
  {
    id: 'habitat', title: 'Onde vive?', prompt: 'Onde vive cada animal?', groups: ['Vive na terra 🌍', 'Vive na água 🌊'], minLevel: 1,
    a: ['🐘 Elefante', '🦁 Leão', '🐄 Vaca', '🐒 Macaco', '🦒 Girafa', '🐓 Galo'],
    b: ['🐟 Peixe', '🐬 Golfinho', '🐙 Polvo', '🐳 Baleia', '🦈 Tubarão', '🐠 Peixe-palhaço'],
    hint: 'Os animais da água respiram com guelras ou sobem à superfície para respirar.',
  },
  {
    id: 'dieta', title: 'O que come?', prompt: 'O que come cada animal?', groups: ['Come plantas 🌿', 'Come carne 🍖'], minLevel: 2,
    a: ['🐘 Elefante', '🐄 Vaca', '🦒 Girafa', '🐐 Cabra', '🐇 Coelho', '🦓 Zebra'],
    b: ['🦁 Leão', '🐆 Leopardo', '🦈 Tubarão', '🦅 Águia', '🐊 Crocodilo', '🐍 Cobra'],
    hint: 'Os animais com dentes afiados e garras costumam caçar outros animais.',
  },
  {
    id: 'cobertura', title: 'Penas ou pelo?', prompt: 'Como é o corpo de cada animal?', groups: ['Tem penas 🪶', 'Tem pelo 🐾'], minLevel: 3,
    a: ['🐓 Galinha', '🦆 Pato', '🦅 Águia', '🦜 Papagaio', '🐦 Pardal', '🪿 Ganso'],
    b: ['🐈 Gato', '🐕 Cão', '🦁 Leão', '🐒 Macaco', '🐐 Cabra', '🐇 Coelho'],
    hint: 'As aves têm penas e bico; os mamíferos têm pelo.',
  },
  {
    id: 'produtor', title: 'Quem faz o seu alimento?', prompt: 'Quem faz o seu próprio alimento e quem precisa de comer?', groups: ['Faz o seu alimento 🌱', 'Precisa de comer 🍽️'], minLevel: 4,
    a: ['🌾 Capim', '🌽 Milho', '🌳 Imbondeiro', '🫘 Feijoeiro', '🍅 Tomateiro', '🌿 Alga'],
    b: ['🦁 Leão', '🐄 Vaca', '🦗 Gafanhoto', '🦅 Águia', '🐒 Macaco', '🐸 Rã'],
    hint: 'Só as plantas usam a luz do Sol para fazer o seu alimento.',
  },
];
