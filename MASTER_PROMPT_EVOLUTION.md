# MASTER PROMPT — EVOLUÇÃO DO AVENTURA DOS DESCOBRIDORES
## Versão: 2.0 — Experiência infantil, aprendizagem lúdica, imersão e mobilidade

### 1. CONTEXTO E OBJETIVO

Já existe uma primeira versão funcional do projeto Aventura dos Descobridores.

A versão atual apresenta uma estética visual inspirada em jogos de construção voxel, semelhante ao universo visual de Minecraft. Embora o resultado visual inicial seja satisfatório, a experiência de jogo ainda está longe do objetivo pedagógico e de entretenimento pretendido.

Depois de analisar a versão atual, identificaram-se problemas importantes:

1. A personagem aparece demasiado distante da câmara, reduzindo a sensação de proximidade e envolvimento.
2. A personagem parece demasiado realista e pouco expressiva, dificultando a criação de uma ligação emocional com o jogador.
3. Nos dispositivos móveis não existe um mecanismo adequado para movimentar a personagem através de um joystick virtual.
4. O jogo apresenta predominantemente exercícios tradicionais, sem uma verdadeira experiência de videojogo.
5. As atividades educativas são demasiado textuais e exigem competências de leitura que crianças pequenas ainda não desenvolveram.
6. Não existe um sistema suficientemente interessante de missões, objetivos, descobertas e desafios que motive a criança a continuar a explorar.
7. A experiência não distingue adequadamente as necessidades de aprendizagem das diferentes idades.

Quero transformar o projeto numa verdadeira aventura educativa, na qual a criança aprende porque precisa de utilizar os seus conhecimentos para explorar, ultrapassar obstáculos, encontrar objetos, ajudar personagens e completar missões.

**A prioridade deixa de ser apresentar exercícios e passa a ser criar experiências de aprendizagem através da brincadeira.**

Não quero começar um projeto novo nem substituir indiscriminadamente o código existente. Quero que compreendas profundamente a implementação atual e evoluas o produto preservando aquilo que já funciona.

---

### 2. PRIMEIRA RESPONSABILIDADE: AUDITORIA DO PROJETO

Antes de programar, realiza uma auditoria completa do repositório.

Analisa:

- Todos os ficheiros Markdown existentes.
- README e documentação técnica.
- AGENTS.md e instruções dos agentes, caso existam.
- Arquitetura frontend e backend.
- Motor gráfico utilizado.
- Sistema de câmaras.
- Sistema de personagens.
- Controlos de movimentação.
- Sistema de missões.
- Sistema de exercícios educativos.
- Sistema de progressão.
- Componentes de interface.
- Gestão de áudio.
- Implementação responsiva.
- Sistema de armazenamento de progresso.
- Configuração do Git.
- Histórico de commits e estado do repositório.

Executa o jogo na sua versão atual e observa a experiência real.

Identifica exatamente:
- O que funciona.
- O que está incompleto.
- O que está visualmente desajustado.
- O que não funciona em dispositivos móveis.
- O que está a impedir uma experiência de aprendizagem adequada às crianças mais pequenas.

Não assumas que uma funcionalidade está correta apenas porque existe no código.

Preserva alterações locais do proprietário do projeto. Não apagues, substituas ou reinicies trabalho existente.

---

### 3. PESQUISA PROFUNDA: DESENVOLVIMENTO INFANTIL E MOTIVAÇÃO

Esta fase é obrigatória e deverá anteceder as decisões de implementação.

Quero que utilizes a pesquisa na Internet para compreender o que torna uma experiência lúdica educativa, interessante e adequada ao desenvolvimento infantil.

Não procures simplesmente artigos sobre gamificação ou técnicas genéricas de retenção.

Investiga especificamente:

**A. Desenvolvimento cognitivo infantil**
- Como crianças dos 4 aos 5 anos aprendem?
- Como desenvolvem reconhecimento de letras e sons?
- Como começam a compreender números e quantidades?
- Como aprendem novas palavras?
- Qual é a importância de imagens, sons, repetição e associação?
- Que tipo de instruções conseguem compreender?
- Qual é a importância da experimentação e da brincadeira imaginativa?

**B. Motivação infantil**
Investiga os fatores que favorecem:
- Curiosidade.
- Vontade de explorar.
- Sentimento de conquista.
- Autonomia.
- Ligação emocional com personagens.
- Satisfação em resolver desafios.
- Descoberta de elementos escondidos.
- Progressão.
- Narrativas interessantes.
- Reconhecimento das capacidades adquiridas.

**C. Design de videojogos para crianças**
Analisa:
- Adventure games.
- Exploration games.
- Sandbox games.
- Educational games.
- Game-based learning.
- Play-based learning.
- Quest systems.
- Collectibles.
- Environmental storytelling.
- Adaptive difficulty.
- Character attachment.
- Reward design.

Estuda experiências de produtos educativos e videojogos reconhecidos, procurando compreender as mecânicas utilizadas, sem copiar personagens, recursos gráficos ou propriedade intelectual de terceiros.

**D. Evidência e qualidade da pesquisa**

Prioriza:
- UNICEF.
- Organização Mundial da Saúde, quando relevante.
- CDC.
- American Academy of Pediatrics.
- Publicações científicas.
- Revisões sistemáticas e meta-análises.
- Universidades e centros especializados em educação infantil.
- Documentação oficial de plataformas de desenvolvimento de jogos.

Consulta, entre outros, estes materiais de referência:

1. UNICEF — Learning through Play:
https://www.unicef.org/sites/default/files/2018-12/UNICEF-Lego-Foundation-Learning-through-Play.pdf

2. CDC — Developmental Milestones at 4 Years:
https://www.cdc.gov/act-early/milestones/4-years.html

3. CDC — Developmental Milestones at 5 Years:
https://www.cdc.gov/act-early/milestones/5-years.html

4. Investigação sobre motivação intrínseca e gamificação:
https://doi.org/10.1007/s11423-023-10337-7

5. Apple — Human Interface Guidelines, Game Controls:
https://developer.apple.com/design/human-interface-guidelines/game-controls

6. American Academy of Pediatrics — Digital Ecosystems, Children, and Adolescents:
https://publications.aap.org/pediatrics/article-lookup/doi/10.1542/peds.2025-075320

Não te limites a estas fontes. Procura investigações complementares, mais recentes e diretamente relacionadas com crianças em idade pré-escolar e escolar.

Para cada descoberta relevante, documenta:
- Fonte.
- Data da publicação.
- Faixa etária estudada.
- Conclusão.
- Limitações da investigação.
- Aplicação prática ao jogo.

Distingue evidência científica de hipóteses de design e opiniões.

Não transformes o projeto numa experiência de manipulação psicológica. Não utilizes técnicas de dependência, ansiedade, pressão social, recompensas aleatórias ou mecanismos concebidos para fazer a criança perder a noção do tempo.

O objetivo é proporcionar uma experiência agradável, saudável e educativa, e não maximizar artificialmente as horas de utilização.

---

### 4. NOVO SISTEMA DE FAIXAS ETÁRIAS

Esta é uma das alterações mais importantes.

O jogo deverá apresentar três perfis de aprendizagem.

Não basta alterar a dificuldade dos exercícios. É necessário alterar a própria maneira como a criança interage, recebe instruções e aprende.

#### PERFIL A — DESCOBRIDORES DOS 4 AOS 5 ANOS

Este perfil deverá ser concebido prioritariamente para crianças que ainda não sabem ler.

Princípios obrigatórios:

- Não exigir leitura para iniciar ou completar uma missão.
- Não apresentar instruções longas.
- Utilizar voz, imagens, animações e demonstrações visuais.
- Apresentar apenas um objetivo simples de cada vez.
- Utilizar botões grandes e facilmente identificáveis.
- Evitar menus complexos.
- Permitir experimentar livremente.
- Não penalizar respostas erradas.
- Não depender de conhecimentos escolares que ainda não foram adquiridos.

Áreas de aprendizagem:

**Português**
- Reconhecimento visual das letras.
- Associação entre letras e sons.
- Identificação de palavras simples através de imagens e áudio.
- Rimas.
- Reconhecimento de sons iniciais.
- Vocabulário do quotidiano.

**Matemática**
- Reconhecimento de números.
- Contagem de objetos.
- Associação entre número e quantidade.
- Identificação de cores e formas.
- Comparação de quantidades.
- Sequências simples.

**Inglês**
- Vocabulário básico.
- Associação entre imagem, som e palavra.
- Cores, animais, números, objetos e cumprimentos.
- Pronúncia através de áudio.

**Exemplos de missões:**

1. Ajuda o coelho a encontrar três cenouras.
2. Apanha todas as letras A espalhadas pelo jardim.
3. Encontra cinco estrelas amarelas.
4. Alimenta os animais colocando a quantidade correta de frutas.
5. Ajuda a abelha a encontrar flores de uma determinada cor.
6. Descobre os objetos cujo nome começa com determinado som.
7. Encontra o número 5 entre vários números.
8. Associa cada animal ao respetivo som.

Estas atividades deverão acontecer dentro do mundo do jogo, com movimento, animações e interação.

A criança não deverá precisar de compreender uma pergunta escrita para saber o que fazer.

#### PERFIL B — EXPLORADORES DOS 6 AOS 8 ANOS

Nesta fase, introduzir gradualmente atividades que exigem leitura, raciocínio e maior autonomia.

Áreas de aprendizagem:

**Português**
- Formação de palavras.
- Separação silábica.
- Leitura de frases curtas.
- Interpretação de histórias.
- Ortografia.
- Vocabulário.

**Matemática**
- Adição e subtração.
- Multiplicação introdutória.
- Divisão através de distribuição.
- Sequências.
- Formas geométricas.
- Resolução de problemas.

**Inglês**
- Palavras e expressões comuns.
- Associação entre frases e imagens.
- Construção de frases simples.
- Compreensão de pequenas instruções.

Exemplos de missões:
- Encontrar letras e organizá-las para abrir uma passagem.
- Ajudar um comerciante a calcular quantos produtos lhe faltam.
- Encontrar animais a partir de pistas escritas.
- Construir uma ponte utilizando a quantidade correta de blocos.
- Organizar os acontecimentos de uma história.
- Encontrar objetos correspondentes às palavras em inglês.

#### PERFIL C — GRANDES EXPLORADORES DOS 9 AOS 12 ANOS

Este perfil deverá apresentar maior profundidade e complexidade.

Áreas de aprendizagem:

**Português**
- Interpretação de textos.
- Compreensão de histórias.
- Gramática.
- Ortografia.
- Construção textual.
- Interpretação de instruções.

**Matemática**
- Multiplicação e divisão.
- Frações.
- Medidas.
- Geometria.
- Problemas com várias operações.
- Lógica e estratégia.

**Inglês**
- Construção de frases.
- Vocabulário.
- Compreensão de pequenos diálogos.
- Interpretação de instruções.
- Gramática introdutória.

**Outras áreas**
- Ciências.
- Educação financeira.
- História e geografia.
- Resolução de problemas.
- Pensamento computacional.

Exemplos de missões:
- Resolver um mistério através de pistas escritas.
- Construir uma cidade com recursos limitados.
- Resolver enigmas matemáticos para descobrir um tesouro.
- Compreender instruções para realizar uma experiência científica.
- Organizar uma expedição utilizando mapas e coordenadas.

#### REGRAS DE ADAPTAÇÃO

A idade deverá orientar a experiência inicial, mas não ser o único indicador de dificuldade.

Cada criança poderá apresentar níveis diferentes nas várias áreas.

Implementar progressão adaptativa:
- Quando a criança demonstra domínio, introduzir desafios ligeiramente mais complexos.
- Quando demonstra dificuldade, simplificar a atividade.
- Apresentar dicas visuais e exemplos.
- Permitir repetir sem penalizações.
- Evitar classificar a criança como incapaz.
- Não estabelecer comparações públicas entre crianças.

Os perfis deverão ser configurados por um encarregado de educação, sem recolha obrigatória da data de nascimento.

---

### 5. TRANSFORMAÇÃO DOS EXERCÍCIOS EM VERDADEIROS JOGOS

Esta é a mudança central do projeto.

Não quero que o jogador entre numa região, encontre uma lista de perguntas e responda a exercícios.

Quero que o jogador esteja dentro de um ambiente de jogo onde o conhecimento seja necessário para resolver situações.

Implementa um sistema de missões com os seguintes elementos:

1. Contexto narrativo.
2. Personagem ou situação que desperte interesse.
3. Objetivo simples e percetível.
4. Possibilidade de movimentação e exploração.
5. Interação com objetos.
6. Desafio educativo integrado na experiência.
7. Feedback imediato.
8. Conclusão visualmente satisfatória.
9. Recompensa significativa.
10. Continuação natural da aventura.

#### EXEMPLO 1 — A MISSÃO DAS LETRAS PERDIDAS

Um personagem encontra-se triste porque as letras da sua vila desapareceram.

A criança precisa de explorar o jardim e encontrar determinadas letras.

O jogo apresenta:
- Uma personagem que explica a situação através de áudio e animação.
- Letras distribuídas pelo cenário.
- Diferentes objetos interativos.
- Uma missão simples: encontrar todas as letras A.
- Uma animação quando a criança encontra uma letra.
- Um contador visual de progresso.
- Uma comemoração quando conclui a missão.
- Uma nova possibilidade desbloqueada na vila.

A aprendizagem ocorre durante a exploração, não através de uma ficha de exercícios.

#### EXEMPLO 2 — O BOSQUE DOS NÚMEROS

A criança encontra uma personagem que precisa de alimentar determinados animais.

O desafio consiste em recolher a quantidade correta de alimentos.

Exemplo:
O animal precisa de cinco maçãs.

A criança deverá:
- Explorar o espaço.
- Encontrar maçãs.
- Recolher cada unidade.
- Acompanhar visualmente a quantidade.
- Entregar os alimentos.
- Observar a reação do animal.

Desta maneira, desenvolve a associação entre quantidade e número.

#### EXEMPLO 3 — O MISTÉRIO DAS PALAVRAS

A criança encontra uma porta fechada.

Para a abrir, precisa de descobrir objetos cujo nome começa com determinada letra, ou organizar letras para formar uma palavra.

As dificuldades e instruções deverão adaptar-se ao perfil etário.

#### EXEMPLO 4 — A CONSTRUÇÃO DA PONTE

A criança encontra uma aldeia separada por um rio.

Para construir uma ponte, precisa de:
- Recolher materiais.
- Contar blocos.
- Organizar quantidades.
- Resolver pequenos problemas.
- Construir a estrutura.

O resultado do conhecimento adquirido deverá produzir uma transformação visível no mundo.

#### EXEMPLO 5 — O PRIMEIRO CONTACTO COM INGLÊS

Uma personagem estrangeira visita a aldeia.

A criança precisa de compreender algumas palavras básicas para ajudar a personagem.

O jogo apresenta imagens, áudio e pequenas interações.

Exemplo:
A personagem pede uma maçã utilizando a palavra inglesa correspondente.

A criança procura o objeto e entrega-o.

A aprendizagem acontece numa situação contextualizada.

---

### 6. SISTEMA DE MISSÕES E MOTIVAÇÃO

Desenvolver um sistema que faça a criança ter vontade de descobrir o que existe a seguir.

Investiga e aplica, de maneira saudável, os seguintes princípios:

**Curiosidade**
- Elementos escondidos.
- Caminhos por descobrir.
- Personagens misteriosas.
- Pequenas histórias.
- Objetos colecionáveis.
- Lugares secretos acessíveis através de exploração e resolução de problemas.

**Sentimento de conquista**
- Missões com objetivos claros.
- Progressão visual.
- Reconhecimento do esforço.
- Pequenas comemorações.
- Desbloqueio de novos elementos.
- Transformação do ambiente.

**Autonomia**
- Escolha de caminhos.
- Possibilidade de explorar.
- Diferentes atividades.
- Escolha de personagens.
- Liberdade para repetir missões.

**Ligação emocional**
- Personagens simpáticas.
- Ajudantes e companheiros.
- Reações emocionais.
- Histórias com continuidade.
- Personagens que reconhecem conquistas anteriores.

**Desafios progressivos**
- Objetivos simples inicialmente.
- Introdução gradual de novas mecânicas.
- Desafios ajustados ao desempenho.
- Pistas quando necessário.
- Possibilidade de descobrir diferentes soluções.

Não utilizar apenas pontos, medalhas e estrelas como fonte de motivação.

As recompensas deverão estar ligadas ao universo do jogo: ajudar uma personagem, recuperar uma aldeia, construir um espaço, desbloquear uma nova região ou descobrir uma nova história.

Não implementar:
- Streaks que penalizem dias sem jogar.
- Cronómetros que criem ansiedade desnecessária.
- Perda de conquistas por ausência.
- Recompensas aleatórias pagas.
- Caixas de prémios aleatórios.
- Notificações para pressionar o regresso.
- Leaderboards públicos entre crianças.
- Mecânicas concebidas para prolongar artificialmente o tempo de utilização.

A criança deve poder terminar uma missão e sair naturalmente.

---

### 7. PERSONAGEM E ENVOLVIMENTO VISUAL

O estilo voxel já existente deverá ser preservado como identidade visual do jogo, mas aperfeiçoado.

A personagem atualmente parece demasiado distante e pouco expressiva.

Quero uma experiência visual muito mais próxima e emocional.

Implementar:

**Câmara**
- Aproximar significativamente a câmara da personagem.
- Utilizar uma perspetiva de terceira pessoa mais próxima.
- Implementar seguimento suave da personagem.
- Melhorar o enquadramento.
- Evitar que a personagem fique pequena no ecrã.
- Evitar que elementos do cenário obstruam constantemente a personagem.
- Permitir ajustar a distância da câmara quando tecnicamente adequado.

**Personagem**
- Manter uma aparência claramente estilizada.
- Utilizar proporções visuais adequadas ao universo infantil.
- Dar maior expressividade ao rosto.
- Melhorar olhos, expressões e movimentos.
- Evitar aparência humana excessivamente realista ou uncanny valley.
- Criar animações de felicidade, surpresa, curiosidade, tristeza ligeira e celebração.
- Melhorar movimentos de caminhada, corrida, salto e interação.

**Interações emocionais**

Quando a criança:
- Recolhe um objeto, a personagem demonstra satisfação.
- Completa uma missão, celebra.
- Descobre algo novo, reage com curiosidade.
- Comete um erro, recebe encorajamento.
- Encontra uma personagem, estabelece uma interação visual.

As personagens secundárias também devem apresentar expressões, movimentos e reações.

Quero que o jogador sinta que está a explorar um mundo habitado por personagens com personalidade.

Não exagerar em expressões ou animações que distraiam da aprendizagem.

**Direção artística**

O resultado deverá manter uma identidade própria baseada em construção voxel, cores agradáveis, ambientes ricos e personagens estilizadas.

Não copiar modelos, texturas, personagens, logótipos ou outros recursos proprietários de Minecraft.

---

### 8. CONTROLOS PARA SMARTPHONES E TABLETS

Implementar um sistema de movimentação adequado aos dispositivos táteis.

Quero um joystick virtual semelhante ao utilizado em jogos mobile.

**Joystick de movimentação:**
- Localizado no canto inferior esquerdo.
- Formato circular.
- Base visual discreta e elemento central móvel.
- Resposta proporcional ao movimento do dedo.
- Movimentação em todas as direções necessárias.
- Indicador visual de direção.
- Controlo confortável com o polegar.
- Desaparecer ou reduzir a intensidade visual quando não estiver em utilização, sem prejudicar a descoberta dos controlos.

**Lado direito:**
- Permitir controlar a orientação da câmara através de gestos táteis, se o motor do jogo permitir.
- Disponibilizar um botão contextual de interação.
- Disponibilizar salto quando a mecânica exigir.
- Evitar excesso de botões.

**Comportamento técnico:**
- Suportar multitouch.
- Garantir que o joystick não provoca scroll na página.
- Tratar corretamente a libertação do dedo.
- Impedir que a personagem continue a movimentar-se quando o toque termina, é cancelado ou a aplicação perde foco.
- Implementar uma zona de tolerância adequada.
- Evitar que os controlos se sobreponham a elementos importantes.

Considera as recomendações de acessibilidade e dimensões de alvos táteis da documentação oficial da Apple.

**Controlos alternativos:**
- Computador: teclado e rato.
- Telemóvel: joystick e botões táteis.
- Explorar alternativas simplificadas, como tocar no destino para movimentar a personagem, especialmente para crianças mais novas.

Testar em diferentes tamanhos de ecrã.

Não limitar a implementação a uma demonstração visual do joystick. A personagem deverá responder efetivamente aos movimentos.

---

### 9. EXPERIÊNCIA DE ENTRADA NO JOGO

A primeira experiência é determinante.

Quando uma criança abre o jogo, não deverá encontrar imediatamente um painel cheio de exercícios, estatísticas e menus.

Criar uma introdução envolvente:

1. Apresentar o universo.
2. Mostrar uma personagem amigável.
3. Convidar a criança a explorar.
4. Permitir escolher ou personalizar o avatar.
5. Introduzir os controlos de maneira intuitiva.
6. Criar uma primeira missão extremamente simples.
7. Ensinar através da interação e demonstração.
8. Permitir que a criança comece a explorar livremente.

Para crianças dos 4 aos 5 anos, a introdução deverá ser predominantemente visual e auditiva.

Para as crianças mais velhas, poderá incluir pequenas instruções escritas.

O tutorial deverá ensinar a jogar enquanto o jogo acontece, sem longos manuais.

---

### 10. PORTUGUÊS, INGLÊS E CONTEXTO ANGOLANO

O idioma principal deverá ser português, com especial atenção à experiência de crianças em Angola.

Utilizar exemplos familiares, nomes, alimentos, animais, ambientes e situações do quotidiano.

Evitar referências culturais artificiais ou estereotipadas.

O inglês deverá ser introduzido de forma gradual, através de imagens, pronúncia, associação e interação.

Criar uma estrutura que permita acrescentar outros idiomas futuramente.

Os conteúdos educativos deverão ser verificados antes de integrarem o jogo.

Evitar gerar perguntas, respostas ou explicações educativas automaticamente sem validação.

---

### 11. ARQUITETURA E DOCUMENTAÇÃO MARKDOWN

Quero que atualizes o projeto e a sua documentação para refletir esta nova visão.

Primeiro, analisa todos os ficheiros Markdown existentes.

Não cries duplicações desnecessárias. Atualiza os ficheiros existentes sempre que possível.

Quando necessário, cria ou reorganiza:

- README.md
- MASTER_PROMPT.md
- AGENTS.md
- CHANGELOG.md
- docs/product-vision.md
- docs/game-design.md
- docs/learning-design.md
- docs/age-progression.md
- docs/missions-and-challenges.md
- docs/character-and-camera.md
- docs/mobile-controls.md
- docs/research-and-references.md
- docs/architecture.md

A estrutura final deverá refletir a organização real do projeto, não sendo obrigatório criar todos os documentos acima se já existir uma organização equivalente.

Atualiza as instruções dos agentes para que futuros desenvolvimentos respeitem:
- A visão educativa.
- As faixas etárias.
- A experiência de jogo.
- A identidade visual.
- Os controlos mobile.
- Os princípios de segurança infantil.
- Os critérios de qualidade.

O MASTER_PROMPT.md deverá refletir a nova direção do produto.

O AGENTS.md deverá conter instruções práticas para futuros agentes que trabalhem no repositório.

A documentação não deverá contradizer a implementação efetiva.

---

### 12. ORGANIZAÇÃO DOS AGENTES

Distribui o trabalho entre especialistas:

**Agente 1 — Product Manager**
Coordena o projeto, estabelece prioridades e verifica requisitos.

**Agente 2 — Child Development Researcher**
Pesquisa desenvolvimento infantil, aprendizagem e práticas adequadas a cada idade.

**Agente 3 — Game Designer**
Desenvolve mecânicas, missões, progressão e experiências lúdicas.

**Agente 4 — Character & UX Designer**
Aperfeiçoa personagens, câmaras, animações e experiência visual.

**Agente 5 — Mobile Game Developer**
Implementa joystick, controlos táteis e otimização mobile.

**Agente 6 — Educational Content Designer**
Desenvolve conteúdos de português, matemática, inglês e outras áreas.

**Agente 7 — QA Engineer**
Testa funcionalidades, conteúdos, dispositivos e experiência.

**Agente 8 — Technical Documentation & DevOps**
Atualiza documentação, versionamento, repositório e deployment.

Caso a ferramenta permita execução paralela, delega tarefas independentes.

O agente principal deverá integrar as alterações, evitar conflitos e validar a consistência entre todos os componentes.

---

### 13. PLANO DE IMPLEMENTAÇÃO

Executar por fases.

**FASE 1 — Auditoria e pesquisa**
- Auditar a implementação existente.
- Pesquisar fontes científicas e técnicas.
- Elaborar relatório.
- Atualizar documentação.
- Definir prioridades.

**FASE 2 — Melhorias de imersão**
- Aproximar a câmara.
- Aperfeiçoar a personagem.
- Melhorar animações.
- Implementar feedback emocional.
- Melhorar as interações com personagens secundárias.

**FASE 3 — Controlos mobile**
- Implementar joystick virtual.
- Implementar interação tátil.
- Melhorar a câmara em dispositivos móveis.
- Testar multitouch.
- Corrigir problemas de responsividade.

**FASE 4 — Sistema de aprendizagem por idade**
- Criar os três perfis.
- Implementar instruções visuais e auditivas.
- Organizar conteúdos.
- Adaptar a dificuldade.
- Garantir que os conteúdos são adequados ao desenvolvimento.

**FASE 5 — Novas mecânicas de jogo**
- Implementar missões.
- Criar desafios de exploração.
- Criar recolha de objetos.
- Criar interação com personagens.
- Integrar conteúdos educativos nas mecânicas.
- Criar progressão e recompensas contextuais.

**FASE 6 — Testes e aperfeiçoamento**
- Testes funcionais.
- Testes pedagógicos.
- Testes mobile.
- Testes visuais.
- Testes de desempenho.
- Testes de acessibilidade.
- Correção dos erros identificados.

**FASE 7 — Versionamento e entrega**
- Atualizar versão.
- Atualizar CHANGELOG.
- Criar commits.
- Preparar Pull Request, quando autorizado.
- Validar a implementação.
- Apresentar relatório final.

Não te limites a apresentar um plano. Depois da auditoria e da investigação, executa efetivamente as melhorias, sem interromper o trabalho para solicitar aprovações de decisões técnicas rotineiras.

Pára apenas quando existir um bloqueio real, como falta de credenciais, permissões ou necessidade de uma decisão irreversível.

---

### 14. REGRAS OBRIGATÓRIAS DE GIT E IDENTIDADE DO PROPRIETÁRIO

Este projeto pertence a Domingos.

O versionamento deve respeitar a identidade Git do proprietário.

**Todos os novos commits deverão utilizar a identidade Git verificada de Domingos.**

Antes de criar commits:

1. Verifica `git config user.name`.
2. Verifica `git config user.email`.
3. Confirma que o nome corresponde a Domingos e que o email está legitimamente associado à conta GitHub do proprietário.
4. Se a identidade não estiver corretamente configurada, solicita ao proprietário a configuração do nome e email corretos.
5. Não inventes endereços de email nem simules identidades.

Regras para novos commits:

- Não adicionar assinaturas ou referências de Claude.
- Não adicionar linhas `Co-authored-by` que atribuam autoria ao Claude ou a outros agentes de IA.
- Não incluir marcas de ferramentas de IA nas mensagens de commit.
- Não incluir marcas de ferramentas de IA nos títulos ou descrições das Pull Requests.
- Não incluir marcas de ferramentas de IA nas mensagens de merge.
- Não criar identidades artificiais de contribuidores.
- Não criar commits como se fossem de outras pessoas.
- Utilizar mensagens de commit claras, profissionais e consistentes.

Exemplos de mensagens:

`feat: implementar joystick virtual para dispositivos móveis`

`feat: adicionar sistema de missões para crianças dos 4 aos 5 anos`

`feat: melhorar animações e expressividade das personagens`

`fix: corrigir enquadramento da câmara durante a exploração`

`docs: atualizar documentação pedagógica e arquitetura do jogo`

**Pull Requests e merges:**

- Utilizar a conta GitHub autenticada de Domingos.
- Não falsificar a identidade do autor de uma Pull Request.
- Não adicionar contribuidores fictícios.
- Não inserir referências a marcas de ferramentas de IA.
- Não executar merges sem autorização do proprietário.

**Histórico existente:**

Inspeciona também o histórico já existente.

Não reescrevas commits publicados, não elimines contribuidores anteriores e não faças force push para alterar artificialmente a autoria do histórico.

Se existirem referências antigas a ferramentas de IA nos commits ou contribuidores, apresenta um relatório separado e uma proposta de regularização, aguardando autorização antes de qualquer alteração ao histórico.

O proprietário deverá manter controlo sobre o repositório e os respetivos acessos.

---

### 15. VERSIONAMENTO

Utiliza Semantic Versioning.

Atualiza a versão de acordo com a natureza das alterações:

- PATCH: correções e pequenas melhorias.
- MINOR: novas funcionalidades e mecânicas compatíveis.
- MAJOR: alterações incompatíveis relevantes.

Atualiza os ficheiros de versão existentes e o CHANGELOG.

Mantém consistência entre o código, a documentação, as tags e os releases.

Não declares uma versão final sem testes.

---

### 16. CRITÉRIOS DE ACEITAÇÃO

A evolução só poderá ser considerada concluída quando os seguintes requisitos forem verificados:

**Experiência visual**
- A personagem está suficientemente próxima e visível.
- A câmara acompanha suavemente o movimento.
- As personagens apresentam expressividade.
- As interações produzem reações visuais satisfatórias.

**Mobile**
- O joystick funciona.
- A movimentação responde corretamente.
- Os botões são adequados ao toque.
- Não existem conflitos de gestos.
- A experiência é funcional em smartphones e tablets.

**Aprendizagem**
- Existem três perfis etários.
- O perfil dos 4 aos 5 anos pode ser utilizado sem saber ler.
- As instruções são adequadas ao nível de desenvolvimento.
- Existem atividades de português, matemática e inglês.
- A aprendizagem está integrada no jogo.

**Entretenimento**
- Existem missões com objetivos compreensíveis.
- Existem elementos para explorar.
- Existem objetos para encontrar e colecionar.
- Existem desafios progressivos.
- O mundo reage às conquistas do jogador.
- As recompensas têm significado dentro da narrativa.

**Qualidade**
- Não existem funcionalidades principais apenas decorativas.
- Não existem erros bloqueantes.
- A experiência mantém desempenho aceitável.
- A persistência do progresso funciona.
- A documentação reflete o produto real.
- O versionamento está atualizado.

---

### 17. RELATÓRIO FINAL OBRIGATÓRIO

No final, apresenta um relatório que inclua:

1. Diagnóstico inicial.
2. Principais descobertas da investigação.
3. Fontes científicas e técnicas consultadas.
4. Alterações realizadas na personagem e câmara.
5. Alterações dos controlos mobile.
6. Novas mecânicas de aprendizagem.
7. Funcionalidades por faixa etária.
8. Novas missões implementadas.
9. Ficheiros Markdown atualizados.
10. Alterações arquiteturais.
11. Testes realizados e respetivos resultados.
12. Versão anterior e nova versão.
13. Commits produzidos.
14. Estado do repositório.
15. Funcionalidades ainda pendentes.

Apresenta evidências reais, incluindo capturas de ecrã ou gravações de demonstração quando possível.

Não declares funcionalidades concluídas sem as testar.

---

## RESULTADO FINAL ESPERADO

Quero que o Aventura dos Descobridores deixe de ser uma aplicação de exercícios e se transforme num verdadeiro videojogo educativo.

Uma criança de 4 anos deverá conseguir entrar, perceber o que está a acontecer, movimentar a personagem, explorar o cenário, interagir com personagens e aprender sem precisar de saber ler.

Uma criança de 7 anos deverá encontrar desafios adequados ao seu desenvolvimento.

Uma criança de 11 anos deverá encontrar aventuras que exijam raciocínio, interpretação, estratégia e criatividade.

Quero que as crianças aprendam português, matemática, inglês, ciências e outras competências porque essas aprendizagens fazem parte da aventura.

**A criança não deve sentir que entrou numa sala de aula digital. Deve sentir que entrou num mundo onde há coisas interessantes para descobrir, pessoas para ajudar, problemas para resolver e aventuras para viver.**

A aprendizagem deve ser a consequência natural de jogar bem desenhado.

Prioriza a qualidade real da experiência, não a quantidade de funcionalidades implementadas.