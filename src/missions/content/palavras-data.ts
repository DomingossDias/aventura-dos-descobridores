/** Bancos de conteúdo da Floresta das Palavras (português, com referências a Angola). */

export interface WordItem {
  word: string;
  syllables: string[];
  clue: string;
}

export const WORDS: WordItem[] = [
  // 2 sílabas
  { word: 'bola', syllables: ['bo', 'la'], clue: 'É redonda, rola e chuta-se num jogo de futebol.' },
  { word: 'gato', syllables: ['ga', 'to'], clue: 'Animal que mia e gosta de leite.' },
  { word: 'casa', syllables: ['ca', 'sa'], clue: 'É onde mora a família.' },
  { word: 'pato', syllables: ['pa', 'to'], clue: 'Ave que nada na lagoa e faz quá-quá.' },
  { word: 'mesa', syllables: ['me', 'sa'], clue: 'Tem pratos em cima e é onde comemos.' },
  { word: 'fogo', syllables: ['fo', 'go'], clue: 'É quente e laranja, e aquece a panela.' },
  { word: 'bolo', syllables: ['bo', 'lo'], clue: 'Doce de festa, com velas de aniversário.' },
  { word: 'sapo', syllables: ['sa', 'po'], clue: 'Salta e vive perto da lagoa.' },
  { word: 'vaca', syllables: ['va', 'ca'], clue: 'Dá leite e faz muuu.' },
  { word: 'lua', syllables: ['lu', 'a'], clue: 'Brilha no céu à noite.' },
  { word: 'rio', syllables: ['ri', 'o'], clue: 'A água corre nele até chegar ao mar.' },
  // 3 sílabas
  { word: 'panela', syllables: ['pa', 'ne', 'la'], clue: 'Vai ao lume com a comida lá dentro.' },
  { word: 'sapato', syllables: ['sa', 'pa', 'to'], clue: 'Calça-se no pé.' },
  { word: 'tomate', syllables: ['to', 'ma', 'te'], clue: 'Fruto vermelho que se põe na salada.' },
  { word: 'banana', syllables: ['ba', 'na', 'na'], clue: 'Fruta amarela, com casca, que os macacos adoram.' },
  { word: 'girafa', syllables: ['gi', 'ra', 'fa'], clue: 'Animal com o pescoço muito comprido.' },
  { word: 'macaco', syllables: ['ma', 'ca', 'co'], clue: 'Sobe às árvores e balança-se nos ramos.' },
  { word: 'cadeira', syllables: ['ca', 'dei', 'ra'], clue: 'Serve para te sentares.' },
  { word: 'palanca', syllables: ['pa', 'lan', 'ca'], clue: 'Antílope de grandes cornos, símbolo de Angola.' },
  { word: 'jacaré', syllables: ['ja', 'ca', 'ré'], clue: 'Réptil de boca grande que vive no rio.' },
  { word: 'hospital', syllables: ['hos', 'pi', 'tal'], clue: 'Lugar onde os médicos tratam os doentes.' },
  // 4 sílabas
  { word: 'mandioca', syllables: ['man', 'di', 'o', 'ca'], clue: 'Raiz de onde se faz a farinha do funge.' },
  { word: 'borboleta', syllables: ['bor', 'bo', 'le', 'ta'], clue: 'Inseto de asas coloridas que voa entre as flores.' },
  { word: 'elefante', syllables: ['e', 'le', 'fan', 'te'], clue: 'O maior animal da savana, com tromba e presas.' },
  { word: 'telefone', syllables: ['te', 'le', 'fo', 'ne'], clue: 'Serve para falar com alguém que está longe.' },
  { word: 'chocolate', syllables: ['cho', 'co', 'la', 'te'], clue: 'Doce castanho feito com cacau.' },
  { word: 'bicicleta', syllables: ['bi', 'ci', 'cle', 'ta'], clue: 'Tem duas rodas e pedais.' },
  { word: 'abacaxi', syllables: ['a', 'ba', 'ca', 'xi'], clue: 'Fruta tropical com uma coroa de folhas.' },
  { word: 'imbondeiro', syllables: ['im', 'bon', 'dei', 'ro'], clue: 'Árvore gigante, de tronco muito largo. Também se chama baobá.' },
  { word: 'computador', syllables: ['com', 'pu', 'ta', 'dor'], clue: 'Máquina com ecrã e teclado.' },
  { word: 'semáforo', syllables: ['se', 'má', 'fo', 'ro'], clue: 'Tem luz vermelha, amarela e verde, e manda parar os carros.' },
];

export interface StoryItem {
  id: string;
  title: string;
  lines: string[];
}

/** Histórias com 3, 4 e 5 frases, já na ordem certa. */
export const STORIES: StoryItem[] = [
  { id: 'bolo', title: 'O bolo da Ana', lines: ['A Ana mistura a farinha e os ovos.', 'Depois, o bolo vai ao forno.', 'Por fim, toda a família come o bolo.'] },
  { id: 'planta', title: 'A semente do Kito', lines: ['O Kito põe uma semente na terra.', 'Todos os dias, ele rega a semente.', 'Passado algum tempo, nasce uma flor.'] },
  { id: 'chuva', title: 'A chuva', lines: ['As nuvens escuras enchem o céu.', 'A chuva começa a cair.', 'Depois, aparece um arco-íris.'] },
  { id: 'escola', title: 'A manhã da Luzia', lines: ['De manhã, a Luzia acorda cedo.', 'Ela veste o uniforme e toma o pequeno-almoço.', 'Depois, caminha até à escola.'] },
  { id: 'pintainho', title: 'O pintainho', lines: ['A galinha põe um ovo.', 'O ovo abre-se com um estalinho.', 'Sai um pintainho amarelo.'] },
  { id: 'futebol', title: 'O jogo de futebol', lines: ['Os meninos juntam-se no campo.', 'Eles jogam à bola com alegria.', 'No fim, despedem-se e vão para casa.'] },
  { id: 'bicicleta', title: 'A bicicleta suja', lines: ['O Zé enche o balde de água.', 'Ele ensaboa a bicicleta.', 'Por fim, enxagua-a e deixa-a a secar.'] },
  { id: 'pesca', title: 'O pescador', lines: ['O pescador lança a rede ao mar.', 'A rede enche-se de peixes.', 'Ele volta à praia e vende o peixe.'] },

  { id: 'mercado', title: 'Ida ao mercado', lines: ['A mãe acorda cedo e pega num cesto.', 'No mercado, compra tomates e cebolas.', 'Depois, paga ao vendedor.', 'Por fim, volta para casa e cozinha o almoço.'] },
  { id: 'borboleta', title: 'A lagarta', lines: ['Uma lagarta come muitas folhas.', 'Depois, fecha-se num casulo.', 'Lá dentro, ela transforma-se.', 'Por fim, sai uma linda borboleta.'] },
  { id: 'passeio', title: 'O passeio ao rio', lines: ['A turma sai da escola de autocarro.', 'Ao chegar ao rio, todos observam os peixes.', 'Depois, fazem um piquenique na relva.', 'À tarde, regressam cansados e felizes.'] },
  { id: 'casa', title: 'A casa nova', lines: ['O pedreiro faz os alicerces.', 'Depois, levanta as paredes.', 'Os carpinteiros colocam o telhado.', 'A família entra na casa nova.'] },
  { id: 'livro', title: 'O livro velho', lines: ['A Mara encontra um livro velho na estante.', 'Ela senta-se debaixo da árvore.', 'Lê a história até ao fim.', 'Depois, conta-a aos amigos.'] },
  { id: 'anos', title: 'O aniversário', lines: ['O João acorda, porque é o dia dos seus anos.', 'Os amigos chegam com presentes.', 'Todos cantam os parabéns.', 'O João sopra as velas e faz um desejo.'] },

  { id: 'funge', title: 'Fazer funge', lines: ['Ferve-se a água numa panela.', 'Deita-se a farinha aos poucos.', 'Mexe-se sempre com a colher de pau.', 'Quando fica firme, tira-se do lume.', 'Serve-se o funge bem quentinho.'] },
  { id: 'viagem', title: 'A viagem à casa da avó', lines: ['A família arruma as malas.', 'Todos entram no carro.', 'A viagem demora muitas horas.', 'Param para comer e descansar.', 'Ao anoitecer, chegam à casa da avó.'] },
  { id: 'sapo', title: 'O sapo corajoso', lines: ['Era uma vez um sapo pequeno.', 'Ele tinha medo da água fria.', 'Um dia, a lagoa quase secou.', 'O sapo teve de ser corajoso e saltou.', 'Descobriu que nadar era divertido.'] },
  { id: 'horta', title: 'A horta da turma', lines: ['A turma prepara a terra.', 'Cada criança planta uma semente.', 'Rega-se todos os dias.', 'As plantas crescem verdes e fortes.', 'Chega a colheita e todos provam os legumes.'] },
  { id: 'tempestade', title: 'A tempestade', lines: ['O céu fica escuro de repente.', 'Sopra um vento muito forte.', 'Começa a trovejar e a chover.', 'A família fica em casa, segura.', 'Depois da tempestade, o sol volta a brilhar.'] },
];

export interface ChoiceItem {
  level: 1 | 2 | 3 | 4 | 5;
  prompt: string;
  right: string;
  wrong: string[];
  hint: string;
}

const W = 'Qual palavra está bem escrita?';
export const CHOICES: ChoiceItem[] = [
  // nível 1: ortografia de palavras comuns
  { level: 1, prompt: W, right: 'chuva', wrong: ['xuva', 'chuba'], hint: 'Começa por «ch», como em «chave».' },
  { level: 1, prompt: W, right: 'girafa', wrong: ['jirafa', 'girrafa'], hint: 'Começa por «gi» e só tem um «r».' },
  { level: 1, prompt: W, right: 'queijo', wrong: ['keijo', 'queijio'], hint: 'Escreve-se com «qu» e termina em «jo».' },
  { level: 1, prompt: W, right: 'baleia', wrong: ['baleya', 'balêa'], hint: 'Termina em «eia», como em «areia».' },
  { level: 1, prompt: W, right: 'cheiro', wrong: ['xeiro', 'cheyro'], hint: 'Começa por «ch» e tem «ei» no meio.' },
  { level: 1, prompt: W, right: 'peixe', wrong: ['peixi', 'pexe'], hint: 'Tem «ei» no meio, e termina em «e».' },
  { level: 1, prompt: W, right: 'coelho', wrong: ['coelio', 'cuelho'], hint: 'Termina em «lho», como «olho».' },
  { level: 1, prompt: W, right: 'zebra', wrong: ['sebra', 'zebrra'], hint: 'Começa pela letra «z» e só tem um «r».' },
  // nível 2: ortografia com mais cuidado
  { level: 2, prompt: W, right: 'hoje', wrong: ['oje', 'hodje'], hint: 'Começa por um «h» mudo e tem «j».' },
  { level: 2, prompt: W, right: 'criança', wrong: ['crianssa', 'criansa'], hint: 'Termina em «ça», com cedilha.' },
  { level: 2, prompt: W, right: 'escola', wrong: ['escolla', 'iscola'], hint: 'Começa por «es» e só tem um «l».' },
  { level: 2, prompt: W, right: 'pássaro', wrong: ['passaro', 'pasaro'], hint: 'Leva acento agudo no «á».' },
  { level: 2, prompt: W, right: 'cidade', wrong: ['sidade', 'cidadi'], hint: 'Começa por «ci» e termina em «e».' },
  { level: 2, prompt: W, right: 'garrafa', wrong: ['garafa', 'garrrafa'], hint: 'No meio tem «rr», dois erres.' },
  { level: 2, prompt: W, right: 'feijão', wrong: ['feijam', 'fejão'], hint: 'Tem «ei» no início e termina em «ão», com til.' },
  { level: 2, prompt: W, right: 'abelha', wrong: ['abelia', 'habelha'], hint: 'Termina em «lha», como «ilha».' },
  // nível 3: completar frases (concordância simples)
  { level: 3, prompt: 'As crianças ___ na escola.', right: 'estudam', wrong: ['estuda', 'estudamos'], hint: '«As crianças» são várias, por isso o verbo fica no plural.' },
  { level: 3, prompt: 'O gato ___ o leite.', right: 'bebe', wrong: ['bebem', 'bebemos'], hint: '«O gato» é um só, por isso o verbo fica no singular.' },
  { level: 3, prompt: 'Eu ___ à bola com os meus amigos.', right: 'jogo', wrong: ['joga', 'jogam'], hint: 'Quando é «eu» a jogar, o verbo termina em «o».' },
  { level: 3, prompt: 'Nós ___ muito felizes.', right: 'estamos', wrong: ['estão', 'estou'], hint: 'Com «nós», o verbo termina em «mos».' },
  { level: 3, prompt: 'A menina ___ um desenho.', right: 'pinta', wrong: ['pintam', 'pintamos'], hint: '«A menina» é uma só, por isso o verbo fica no singular.' },
  { level: 3, prompt: 'Os pássaros ___ no céu.', right: 'voam', wrong: ['voa', 'voamos'], hint: '«Os pássaros» são vários, por isso o verbo fica no plural.' },
  { level: 3, prompt: 'Tu ___ muito bem.', right: 'cantas', wrong: ['canto', 'cantam'], hint: 'Com «tu», o verbo termina em «s».' },
  { level: 3, prompt: 'Ontem, eu ___ ao mercado.', right: 'fui', wrong: ['vou', 'irei'], hint: '«Ontem» fala do passado.' },
  // nível 4: plurais, famílias de palavras, frases certas
  { level: 4, prompt: 'Qual é o plural de «flor»?', right: 'flores', wrong: ['flors', 'florês'], hint: 'A seguir ao «r», acrescenta-se «es».' },
  { level: 4, prompt: 'Qual é o plural de «animal»?', right: 'animais', wrong: ['animales', 'animals'], hint: 'As palavras em «al» trocam para «ais».' },
  { level: 4, prompt: 'Qual frase está correta?', right: 'Os meninos brincam no quintal.', wrong: ['Os meninos brinca no quintal.', 'Os menino brincam no quintal.'], hint: 'As palavras da frase têm de concordar: «Os meninos... brincam».' },
  { level: 4, prompt: W, right: 'café', wrong: ['cafe', 'cáfe'], hint: 'O acento agudo fica no «é» final.' },
  { level: 4, prompt: 'Qual palavra quer dizer o contrário de «grande»?', right: 'pequeno', wrong: ['enorme', 'alto'], hint: 'Pensa no tamanho de uma formiga.' },
  { level: 4, prompt: '«Feliz» é uma palavra parecida com...', right: 'contente', wrong: ['zangado', 'cansado'], hint: 'Pensa em como te sentes num dia de festa.' },
  { level: 4, prompt: '«Dia» é o contrário de...', right: 'noite', wrong: ['tarde', 'manhã'], hint: 'Quando o sol se põe, chega a...' },
  { level: 4, prompt: 'Qual é o plural de «lição»?', right: 'lições', wrong: ['liçãos', 'liçães'], hint: 'As palavras em «ão» têm vários plurais. Este termina em «ões».' },
  // nível 5: casos mais difíceis
  { level: 5, prompt: 'Vou ___ escola de manhã.', right: 'à', wrong: ['há', 'as'], hint: 'É «a» (para) mais «a» (a escola) e juntam-se: «à».' },
  { level: 5, prompt: '___ muitos anos que moro aqui.', right: 'Há', wrong: ['À', 'Ah'], hint: 'Aqui «há» quer dizer que o tempo já passou.' },
  { level: 5, prompt: 'Gosto de jogar, ___ hoje tenho de estudar.', right: 'mas', wrong: ['mais', 'más'], hint: '«Mas» liga duas ideias diferentes.' },
  { level: 5, prompt: 'Qual frase tem a pontuação certa?', right: 'Onde vais?', wrong: ['Onde vais.', 'Onde vais!'], hint: 'É uma pergunta, por isso termina com um ponto de interrogação.' },
  { level: 5, prompt: W, right: 'obrigado', wrong: ['obrigádo', 'obrigardo'], hint: 'Não leva acento e não tem «r» antes do «d».' },
  { level: 5, prompt: 'Qual palavra rima com «coração»?', right: 'canção', wrong: ['cadeira', 'janela'], hint: 'Rima quando o final soa igual: «-ação».' },
  { level: 5, prompt: 'Qual palavra pertence ao grupo: gato, cão, cavalo...?', right: 'leão', wrong: ['mesa', 'sapato'], hint: 'O grupo é dos animais.' },
  { level: 5, prompt: 'A Rita e o Rui são irmãos. ___ vivem na mesma casa.', right: 'Eles', wrong: ['Ela', 'Eu'], hint: 'Fala-se de duas pessoas, uma menina e um menino.' },
];
