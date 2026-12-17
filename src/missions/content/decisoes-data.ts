/** Bancos de conteúdo da Cidade das Decisões (dinheiro, cidadania e emoções). */
import type { BudgetItem } from '../types';
import type { SortTopic } from './ciencia-data';
import type { ChoiceItem } from './palavras-data';

const c = (level: ChoiceItem['level'], prompt: string, right: string, wrong: [string, string], hint: string): ChoiceItem => ({ level, prompt, right, wrong, hint });

export const CONFLITOS_CHOICES: ChoiceItem[] = [
  // nível 1
  c(1, 'O teu amigo está triste porque perdeu o brinquedo. O que fazes?', 'Pergunto o que se passa e ajudo a procurar', ['Rio-me dele', 'Finjo que não vejo'], 'Um bom amigo ajuda e consola.'),
  c(1, 'Dois meninos querem o mesmo baloiço. Qual é a melhor ideia?', 'Cada um usa à vez', ['O mais forte fica com ele', 'Ninguém brinca'], 'Uma solução justa é boa para os dois.'),
  c(1, 'Sem querer, empurraste um colega. O que deves dizer?', 'Desculpa, não foi por mal', ['A culpa é tua', 'Nada, finjo que não aconteceu'], 'Pedir desculpa mostra que és respeitador.'),
  c(1, 'A professora está a explicar. O que deves fazer?', 'Ouvir em silêncio e levantar o dedo para falar', ['Falar mais alto do que ela', 'Sair da sala'], 'Para todos aprenderem, falamos um de cada vez.'),
  c(1, 'Encontras uma carteira no chão da escola. O que fazes?', 'Entrego-a ao professor', ['Guardo-a para mim', 'Deito-a ao lixo'], 'A carteira tem dono, que a está a procurar.'),
  c(1, 'Um colega novo não tem com quem brincar. O que podes fazer?', 'Convidá-lo para brincar', ['Ignorá-lo', 'Dizer que não pode'], 'Lembra-te de como é difícil chegar a um sítio novo.'),
  // nível 2
  c(2, 'Estás zangado porque perdeste o jogo. Qual é uma boa maneira de acalmar?', 'Respirar fundo e contar até dez', ['Gritar com os colegas', 'Estragar o jogo'], 'Acalmar o corpo ajuda a pensar melhor.'),
  c(2, 'O teu irmão quer ver um desenho e tu queres ver outro. Qual é a solução justa?', 'Combinar: hoje um, amanhã o outro', ['Esconder o comando', 'Chorar até ele desistir'], 'Na solução justa, os dois ganham um bocadinho.'),
  c(2, 'Um amigo copiou o teu trabalho sem pedir. O que é melhor fazer?', 'Falar com calma e dizer que não gostaste', ['Rasgar o caderno dele', 'Nunca mais falar com ele'], 'Falar com calma resolve mais do que zangar-se.'),
  c(2, 'Uma colega ficou sozinha porque a excluíram do grupo. O que fazes?', 'Chamo-a para o grupo', ['Rio-me com os outros', 'Não me meto'], 'Todos merecem ter amigos.'),
  c(2, 'Prometeste ajudar a avó, mas começou um jogo divertido. O que fazes?', 'Cumpro a promessa e jogo depois', ['Esqueço a promessa', 'Digo que estou doente'], 'Quem cumpre o que promete merece confiança.'),
  c(2, 'Estás com medo antes de uma apresentação. O que ajuda?', 'Respirar fundo e treinar antes', ['Fugir para casa', 'Dizer que não sabes nada'], 'O treino dá confiança.'),
  // nível 3
  c(3, 'Na equipa, cada um tem ideias diferentes. Como se decide?', 'Ouvimos todos e escolhemos em conjunto', ['Manda quem grita mais', 'Cada um faz o que quer, sozinho'], 'Numa equipa, todas as vozes contam.'),
  c(3, 'Se gastares toda a mesada num dia, o que pode acontecer?', 'Ficas sem dinheiro para o resto da semana', ['A mesada aparece de novo', 'Ficas com mais dinheiro'], 'O dinheiro gasto já não volta.'),
  c(3, 'Uma colega foi culpada de algo que não fez. Tu viste tudo. O que fazes?', 'Digo a verdade ao professor', ['Fico calado', 'Rio-me'], 'Ser justo é defender a verdade.'),
  c(3, 'Duas amigas discutem. O que é melhor?', 'Pedir a cada uma que explique e ouvir com calma', ['Tomar logo o partido de uma', 'Dizer-lhes que são tontas'], 'Para resolver, é preciso ouvir as duas partes.'),
  c(3, 'Falta água num poço da aldeia. Qual é a atitude cooperativa?', 'Combinar turnos para que todos tenham água', ['Levar toda a água só para mim', 'Ignorar o problema'], 'Partilhar recursos protege toda a gente.'),
  c(3, 'Estragaste uma coisa do teu amigo. Qual é a melhor atitude?', 'Contar a verdade e oferecer-me para arranjar', ['Esconder os pedaços', 'Culpar o gato'], 'Assumir o erro é um ato de coragem.'),
  // nível 4
  c(4, 'A turma tem 20 moedas para uma festa. Qual é um bom primeiro passo?', 'Combinar o que é mais importante e fazer uma lista', ['Gastar tudo em balões', 'Cada um compra o que quer, sem avisar'], 'Planear antes de gastar evita desperdício.'),
  c(4, 'Queres comprar uma bola de 10 moedas e só tens 4. O que podes fazer?', 'Poupar um pouco todas as semanas', ['Pedir à força aos colegas', 'Desistir sem pensar'], 'Pequenas poupanças crescem com o tempo.'),
  c(4, 'A cidade tem pouco dinheiro: a escola precisa de obras e há um parque novo para construir. O que se decide primeiro?', 'Arranjar a escola, que é uma necessidade', ['Construir o parque, que é mais bonito', 'Fechar a escola'], 'Primeiro o que é preciso, depois o que é desejado.'),
  c(4, 'Um vizinho faz muito barulho à noite. Como resolver?', 'Falar com ele com respeito e pedir silêncio', ['Fazer ainda mais barulho', 'Estragar o portão dele'], 'Conversar com respeito costuma resultar.'),
  c(4, 'Um anúncio diz «compra já, só hoje!». O que pensas?', 'Verifico se preciso mesmo e comparo o preço', ['Compro logo, antes que acabe', 'Compro tudo o que aparece'], 'Os anúncios querem que tenhas pressa.'),
  c(4, 'Uma regra da turma não agrada a alguns. Como decidir de forma justa?', 'Votar e aceitar o resultado', ['Mandar sem ouvir ninguém', 'Mudar a regra todos os dias'], 'A votação dá voz a todos.'),
  // nível 5
  c(5, 'A cidade ganhou 100 moedas. Há um buraco perigoso na estrada e um concerto. O que é mais responsável?', 'Arranjar o buraco primeiro e usar o resto no concerto', ['Gastar tudo no concerto', 'Guardar tudo e não arranjar nada'], 'A segurança vem primeiro.'),
  c(5, 'Um amigo não devolve o dinheiro que lhe emprestaste. O que fazes?', 'Falo com ele com calma e combinamos como devolver', ['Tiro-lhe algo em troca', 'Deixo de ser amigo sem dizer nada'], 'Falar abertamente evita zangas maiores.'),
  c(5, 'Numa decisão difícil, qual é um bom método?', 'Pensar nas opções e nas consequências de cada uma', ['Escolher à sorte', 'Fazer o que o primeiro amigo disser'], 'Decidir bem é pensar no que pode acontecer depois.'),
  c(5, 'Poupas 2 moedas por semana durante 5 semanas. Quantas moedas tens?', '10 moedas', ['7 moedas', '25 moedas'], 'Soma 2 + 2 + 2 + 2 + 2.'),
  c(5, 'Dois bairros querem usar o mesmo campo de futebol. Qual é uma solução boa para os dois?', 'Fazer um horário com dias diferentes para cada bairro', ['Só o bairro maior pode usar', 'Fechar o campo'], 'Uma boa solução respeita os dois lados.'),
  c(5, 'Se todos deitarem lixo ao rio, o que acontece à cidade?', 'A água fica suja e todos ficam prejudicados', ['Nada, é só um bocadinho', 'O rio fica mais limpo'], 'Pequenos gestos de muitas pessoas somam-se.'),
];

export const DECISOES_TOPICS: SortTopic[] = [
  {
    id: 'precisar', title: 'Preciso ou quero?', prompt: 'É uma necessidade (preciso) ou um desejo (quero)?', groups: ['Preciso 🏠', 'Quero 🎁'], minLevel: 1,
    a: ['🍞 Comida', '💧 Água potável', '🧥 Roupa para o frio', '💊 Médico quando se está doente', '🏠 Uma casa', '📚 Material da escola'],
    b: ['🧸 Brinquedo novo', '🍦 Gelado', '📱 Telemóvel de último modelo', '🎮 Jogo de vídeo', '👟 Ténis de marca', '🍭 Doces'],
    hint: 'Sem as necessidades não conseguimos viver bem. Os desejos são extras.',
  },
  {
    id: 'cuidar', title: 'Cuidar da cidade', prompt: 'Este gesto cuida da cidade ou estraga-a?', groups: ['Cuida da cidade 💚', 'Estraga a cidade 🚫'], minLevel: 2,
    a: ['🗑️ Pôr o lixo no caixote', '🪴 Regar o jardim da rua', '💡 Apagar a luz que não é precisa', '🚸 Atravessar na passadeira', '🎨 Pintar um muro com os vizinhos', '♻️ Separar o lixo para reciclar'],
    b: ['🚯 Deitar lixo no chão', '🖍️ Riscar as paredes', '🚰 Deixar a torneira aberta', '🪑 Partir um banco do jardim', '🔊 Fazer barulho de madrugada', '🔥 Queimar lixo na rua'],
    hint: 'Pensa: se toda a gente fizesse isto, a cidade ficava melhor ou pior?',
  },
  {
    id: 'cooperar', title: 'Trabalhar em equipa', prompt: 'Este gesto ajuda ou atrapalha a equipa?', groups: ['Ajuda a equipa 🤝', 'Atrapalha a equipa 🙅'], minLevel: 3,
    a: ['🔁 Partilhar o material', '⏳ Esperar pela minha vez', '👂 Ouvir a opinião dos outros', '🫶 Ajudar quem está em dificuldade', '📋 Dividir as tarefas', '👏 Elogiar um bom trabalho'],
    b: ['🙋 Ficar com tudo para mim', '🗣️ Interromper sempre', '😝 Rir de quem erra', '🏃 Fugir ao trabalho', '📢 Gritar para mandar nos outros', '🙈 Não ouvir ninguém'],
    hint: 'Numa equipa, todos contam e todos ajudam.',
  },
  {
    id: 'dinheiro', title: 'Boas ideias com o dinheiro', prompt: 'É uma boa ou uma má ideia com o dinheiro?', groups: ['Boa ideia 💰', 'Má ideia ⚠️'], minLevel: 4,
    a: ['🐷 Guardar uma parte da mesada', '📝 Fazer uma lista antes de ir às compras', '🔎 Comparar preços', '🍞 Comprar primeiro o que é preciso', '⏳ Poupar para algo que quero muito', '🧾 Contar o troco'],
    b: ['💸 Gastar tudo no primeiro dia', '🛍️ Comprar só porque vi um anúncio', '🤝 Pedir emprestado e esquecer de devolver', '🪙 Perder o troco sem ver', '🎰 Apostar a mesada', '🧱 Comprar sem ver o preço'],
    hint: 'Quem planeia, compara e poupa costuma decidir melhor.',
  },
];

export interface BudgetScenario {
  id: string;
  title: string;
  needs: Omit<BudgetItem, 'need'>[];
  wants: Omit<BudgetItem, 'need'>[];
}
const it = (icon: string, name: string, cost: number) => ({ icon, name, cost });

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  {
    id: 'escola', title: 'A escola da aldeia',
    needs: [it('📚', 'Livros', 4), it('✏️', 'Lápis e cadernos', 3), it('🪑', 'Carteiras', 5)],
    wants: [it('🎈', 'Balões', 3), it('🎠', 'Carrossel', 6), it('🍭', 'Rebuçados', 2), it('🎨', 'Tinta dourada', 4)],
  },
  {
    id: 'festa', title: 'A festa da aldeia',
    needs: [it('🍞', 'Pão', 3), it('💧', 'Água potável', 2), it('🍉', 'Fruta', 3)],
    wants: [it('🎆', 'Fogo de artifício', 7), it('🔊', 'Colunas enormes', 6), it('🧁', 'Bolo gigante', 5), it('🎩', 'Chapéus de festa', 2)],
  },
  {
    id: 'saude', title: 'O posto de saúde',
    needs: [it('💊', 'Medicamentos', 5), it('🩹', 'Ligaduras', 3), it('🛏️', 'Camas', 6)],
    wants: [it('📺', 'Televisão grande', 6), it('🪴', 'Plantas de luxo', 3), it('🎶', 'Rádio novo', 3), it('🖼️', 'Quadros dourados', 4)],
  },
  {
    id: 'horta', title: 'A horta da comunidade',
    needs: [it('🌱', 'Sementes', 3), it('🪣', 'Regadores', 2), it('⛏️', 'Enxadas', 4)],
    wants: [it('🧢', 'Chapéus bonitos', 3), it('⛲', 'Fonte enfeitada', 5), it('🪁', 'Papagaios', 2), it('🧸', 'Espantalho de luxo', 4)],
  },
  {
    id: 'poco', title: 'O poço da aldeia',
    needs: [it('⛏️', 'Cavar o poço', 6), it('🪣', 'Balde e corda', 2), it('🧱', 'Tijolos para a borda', 3)],
    wants: [it('🗿', 'Estátua', 5), it('🚩', 'Bandeiras', 2), it('💡', 'Luzes coloridas', 4), it('🏺', 'Jarras pintadas', 3)],
  },
];
