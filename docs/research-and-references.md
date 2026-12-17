# Pesquisa e referências — Aventura dos Descobridores

Data da pesquisa: 17 de dezembro de 2026. Público: crianças dos 4 aos 12 anos (Angola, português), aventura 3D voxel, sem publicidade e sem dados pessoais.

## Notas de método e honestidade

- Só são citadas fontes que foram efetivamente abertas nesta sessão. Para cada uma indica-se o URL exato. As que não foi possível abrir estão na secção 5, sem resumo.
- Classificação usada: **[EVIDÊNCIA]** (estudo, meta-análise ou organismo oficial), **[HIPÓTESE DE DESIGN]** (inferência nossa a partir da evidência, a validar com crianças reais), **[OPINIÃO]** (prática da indústria ou opinião de especialistas).
- A leitura de páginas HTML foi feita com uma ferramenta que resume o conteúdo (WebFetch). Os PDFs da UNICEF, NELP, Baroody et al., Ryan & Deci e OMS foram também descarregados e lidos como texto (pdftotext). Os números abaixo só aparecem quando constavam do texto lido.
- Onde só se leu o resumo (abstract) e não o artigo completo, está indicado.
- Quase todos os estudos são de países de rendimento alto. **Não encontrei evidência específica sobre crianças angolanas** em nenhuma das fontes; a transferência para Angola é sempre uma [HIPÓTESE DE DESIGN].

---

## 1. Resumo executivo (decisões de design que a pesquisa suporta)

1. Brincar com autonomia, alegria, significado e iteração (tentar de novo sem penalização) é a base pedagógica sugerida pela UNICEF/LEGO Foundation. [EVIDÊNCIA/síntese de política]
2. Dar escolhas reais à criança (o que explorar, por que ordem) apoia a autonomia. A meta-análise de gamificação (2024) mostra efeito positivo na perceção de autonomia e relação, mas efeito mínimo na competência. Logo, o jogo deve tornar a competência visível, não só "pontos". [EVIDÊNCIA]
3. Recompensas externas contingentes ao desempenho tendem a minar a motivação intrínseca (Ryan & Deci 2000, citando a meta-análise de Deci, Koestner & Ryan 1999). Preferir feedback informativo e curiosidade a moedas, estrelas e rankings. [EVIDÊNCIA, com debate]
4. Marcos CDC (revistos em dezembro de 2026): aos 4 anos não há marco de contagem nem de letras; aos 5 anos "conta até 10", "nomeia alguns números de 1 a 5", "nomeia algumas letras", "reconhece rimas simples". Conteúdo para 4–5 anos deve começar por quantidades 1–3 (subitizing), rimas, sons e letras do nome. [EVIDÊNCIA]
5. A consciência fonológica é preditor de literacia posterior; as intervenções centradas no código (som + letras) tiveram efeitos moderados a grandes, mas eram sobretudo presenciais, em pequeno grupo e dirigidas por adultos. Um jogo isolado não substitui o adulto. [EVIDÊNCIA com limitações]
6. Vocabulário/L2: palavra na L1 + imagem foi melhor do que só L1 ou só imagem em testes imediatos (meta-análise 2025, idades não indicadas no resumo). Usar imagem + palavra em português (e inglês como L2 opcional). Áudio: não confirmado nesta pesquisa. [EVIDÊNCIA parcial]
7. Jogos digitais têm efeito moderado na aprendizagem em K-16 (g = 0,33) e o design importa tanto quanto o meio; realismo visual e histórias muito densas associaram-se a efeitos menores. Manter o voxel simples e focado no objetivo de aprendizagem. [EVIDÊNCIA, estudo de 6–25 anos, não de pré-escolares]
8. OMS 2019: dos 3 aos 4 anos, tempo de ecrã sedentário não mais de 1 hora por dia ("menos é melhor"). A AAP (2026) afasta-se de limites simples e centra-se na qualidade e no contexto, e critica desenhos "de engagement". O jogo deve ter pausas naturais e sessões curtas. [EVIDÊNCIA/orientação oficial]
9. Controlos táteis: WCAG 2.2 pede 24×24 px (AA) e 44×44 px (AAA); NN/g recomenda 2×2 cm para crianças pequenas e preferir toque no destino a arrastar com precisão. Para joystick virtual: `touch-action: none` e `setPointerCapture`. [EVIDÊNCIA técnica + OPINIÃO]
10. Privacidade: coletar zero dados pessoais, sem identificadores persistentes de terceiros e sem anúncios é o caminho mais simples face ao COPPA, ao RGPD e à Lei angolana 22/11. [EVIDÊNCIA legal; aconselhamento jurídico local ainda necessário]

---

## 2. Descobertas por tema

Formato de cada ficha: **Fonte** | **Data** | **Faixa etária** | **Conclusão** | **Limitações** | **Aplicação ao jogo** | **Classificação**.

### Tema 0. Fontes de base obrigatórias

**0.1 UNICEF/LEGO Foundation, "Learning through play"**
- Fonte: *Learning through play: Strengthening learning through play in early childhood education programmes* (advocacy brief). https://www.unicef.org/sites/default/files/2018-12/UNICEF-Lego-Foundation-Learning-through-Play.pdf (aberta; 36 páginas, texto extraído).
- Data: outubro de 2018.
- Faixa etária: educação pré-primária (primeira infância); o documento diz que a aprendizagem pelo brincar é relevante "durante toda a primeira infância e além".
- Conclusão: o brincar de qualidade tem cinco características: alegre, ativamente envolvente, iterativo, socialmente interativo e significativo. Sublinha a "agência" da criança (iniciativa, decisão, escolha). Alerta para o risco de empurrar métodos do ensino primário para o pré-primário.
- Limitações: é um documento de advocacia/políticas para educação pré-escolar presencial; no texto lido não há análise de jogos digitais (a pesquisa por "digital" não deu resultados).
- Aplicação: cada missão deve ser rejogável sem punição (iterativa), com escolhas, e ligada a algo conhecido da criança (fauna, paisagem e cultura angolanas). Modo cooperativo local (duas crianças, um dispositivo) é opcional para a dimensão social.
- Classificação: [EVIDÊNCIA] (síntese de organismo oficial) com aplicação ao digital como [HIPÓTESE DE DESIGN].

**0.2 CDC, marcos aos 4 anos**
- Fonte: https://www.cdc.gov/act-early/milestones/4-years.html (aberta).
- Data: "última revisão" 15 de dezembro de 2026, segundo a página.
- Faixa etária: 4 anos.
- Conclusão: marcos incluem frases de 4 ou mais palavras, "diz algumas palavras de uma canção, história ou lengalenga", "nomeia algumas cores", "diz o que vem a seguir numa história conhecida", "desenha uma pessoa com 3 ou mais partes do corpo", "segura o lápis entre os dedos e o polegar". **Não há marco de contagem, letras ou rimas aos 4 anos.**
- Limitações: marcos descrevem o que a maioria faz, não são currículo; não são específicos de Angola.
- Aplicação: aos 4 anos, privilegiar cores, sequências de história, canções/lengalengas e toques simples; sem exigir ler ou contar além de 1–3.
- Classificação: [EVIDÊNCIA].

**0.3 CDC, marcos aos 5 anos**
- Fonte: https://www.cdc.gov/act-early/milestones/5-years.html (aberta).
- Data: "última revisão" 15 de dezembro de 2026, segundo a página.
- Faixa etária: 5 anos.
- Conclusão: "conta até 10"; "nomeia alguns números de 1 a 5 quando se aponta"; "usa ou reconhece rimas simples (bat-cat, ball-tall)"; "nomeia algumas letras"; "escreve algumas letras do nome"; "atenção durante 5 a 10 minutos em atividades"; "segue regras ou espera a vez em jogos".
- Limitações: idem; exemplos de rimas são em inglês.
- Aplicação: missões com duração-alvo de 5 a 10 minutos para os mais novos; rimas e letras devem ser em português (ex.: pão/mão, bola/cola) e do nome da criança, sem pedir nome real (ver tema H).
- Classificação: [EVIDÊNCIA] para os marcos; duração-alvo é [HIPÓTESE DE DESIGN].

**0.4 Meta-análise sobre gamificação e motivação intrínseca**
- Fonte: Li, L., Hew, K. F., Du, J. (2024). *Gamification enhances student intrinsic motivation, perceptions of autonomy and relatedness, but minimal impact on competency: a meta-analysis and systematic review*. Educational Technology Research and Development, vol. 72. https://doi.org/10.1007/s11423-023-10337-7
- Acesso: a página da Springer redirecionou para autenticação e **não consegui aceder ao texto**. Os metadados e o resumo (abstract) foram lidos através da API pública Crossref: https://api.crossref.org/works/10.1007/s11423-023-10337-7 . Tudo o que se segue vem apenas do resumo.
- Data: 16 de janeiro de 2024 (data "issued" no Crossref).
- Faixa etária: estudantes (não especificada no resumo; a literatura de gamificação é dominada por ensino superior e escolar). Não é um estudo de pré-escolares.
- Conclusão: 35 intervenções (2500 participantes), publicadas entre 2011 e 2022: efeito pequeno e significativo a favor da gamificação (Hedges g = 0,257; IC 95% 0,043–0,471). Autonomia g = 0,638; relação g = 1,776; competência g = 0,277 (mínimo). A revisão sistemática de 31 estudos aponta como desafios a falta de competência e de autonomia percebidas.
- Limitações: só resumo lido; heterogeneidade elevada implícita nos IC largos; não é específico de crianças pequenas.
- Aplicação: gamificar com autonomia (escolher o caminho) e relação (companheiros/ajudantes no jogo), e reforçar a competência com feedback claro do que a criança aprendeu ("já sabes contar até 3 coisas").
- Classificação: [EVIDÊNCIA] (meta-análise) + aplicação [HIPÓTESE DE DESIGN].

**0.5 Apple Human Interface Guidelines, controlos de jogo e layout**
- Fontes: https://developer.apple.com/design/human-interface-guidelines/game-controls e https://developer.apple.com/design/human-interface-guidelines/layout
- **Não consegui aceder ao conteúdo** (as páginas devolveram apenas o título; são renderizadas por JavaScript). Não resumo de memória. O valor de 44×44 pt fica documentado através do WCAG 2.5.5 (44×44 px CSS) no tema G, que consegui abrir.

**0.6 AAP, ecossistemas digitais**
- Fonte: https://publications.aap.org/pediatrics/article-lookup/doi/10.1542/peds.2025-075320 — **não consegui aceder (HTTP 403)**.
- Em sua substituição, abri a explicação oficial da AAP para famílias: https://www.healthychildren.org/English/family-life/Media/Pages/helping-kids-thrive-in-a-digital-world-AAP-Policy-Explained.aspx (página "atualizada em 3 de junho de 2026", autor Tiffany Munzer). A identificação da declaração de política (Munzer et al., *Digital Ecosystems, Children, and Adolescents*, publicada online a 20 de janeiro de 2026) veio de resultados de pesquisa, não do artigo; trate-a como informação secundária.
- Faixa etária: 0–18 anos, com orientações por idade (0–5, 6–12, 13–18).
- Conclusão (segundo a página para famílias): ir "além de limites simples de tempo de ecrã" para qualidade, contexto e conversa; funcionalidades como reprodução automática, scroll infinito e anúncios dirigidos são descritas como "desenhos baseados em engagement" que podem substituir sono, brincadeira e tempo em família; recompensas por iniciar sessão ou jogar, recolha de dados e marketing são apontados como preocupações; apela a "design centrado na criança". Para 0–5 anos, uso solitário intenso pode afetar linguagem, competências sociais e motoras, sono e autocontrolo. Recomenda co-utilização.
- Limitações: fonte secundária (explicação para pais); a página não dá limites diários por idade.
- Aplicação: sem reprodução automática de níveis, sem recompensas por regressar ao jogo, convite a partilhar o jogo com um adulto, e pausas.
- Classificação: [EVIDÊNCIA/orientação de sociedade científica], de leitura secundária.

### Tema A. Literacia emergente e consciência fonológica (4–5 anos)

**A1. National Early Literacy Panel (NELP), sumário executivo**
- Fonte: Lonigan, C. J. & Shanahan, T., *Developing Early Literacy: Report of the National Early Literacy Panel — Executive Summary*. https://nichd.nih.gov/publications/pubs/Documents/NELPSummary.pdf (aberta; texto extraído do PDF). A data de publicação não consta do excerto lido (o relatório completo é conhecido como de 2008, mas isso não foi verificado nesta sessão).
- Faixa etária: crianças do nascimento até à entrada no ensino primário; o painel diz que há poucos estudos só de pré-escolar.
- Conclusão: intervenções centradas no código ("code-focused") tiveram efeitos "moderados a grandes" em competências de literacia; quase todas incluíam treino de consciência fonológica (detetar ou manipular unidades pequenas de som); poucas usavam rimas como abordagem principal; ensinar letras (nomes/sons) ou fonética simples reforçou o efeito do treino fonológico. Partilha de livros melhorou a linguagem oral.
- Limitações (do próprio texto): efeitos grandes foram sobretudo em atividades individuais ou em pequeno grupo, dirigidas por adultos; muitos estudos de baixa qualidade (excluídos); poucos testes de diferenças por idade; investigadores aplicaram muitas intervenções.
- Aplicação: mini-jogos de "som inicial" (qual imagem começa por /b/?), segmentar sílabas (bater palmas), e ligar o som à letra; rimas como atividade lúdica, não como único método. Incluir modo "joga com um adulto".
- Classificação: [EVIDÊNCIA] (síntese de meta-análises); transposição a jogo digital [HIPÓTESE DE DESIGN].

### Tema B. Subitizing, contagem e correspondência um-a-um

**B1. Baroody et al., desenvolvimento de conceitos cardinais**
- Fonte: Baroody, A. J., Mix, K. S., Kartal, G., Lai, M.-L. (2023). *The Development and Assessment of Early Cardinal-Number Concepts*. Journal of Numerical Cognition, 9(1). https://doi.org/10.5964/jnc.10035 (lida via cópia em https://par.nsf.gov/servlets/purl/10401756 , texto extraído).
- Data: aceite 6 de dezembro de 2022; publicado em março de 2023.
- Faixa etária: 60 crianças de 3 anos.
- Conclusão: as crianças desenvolvem, tipicamente, o reconhecimento e a criação de conjuntos pequenos (menos de 4) antes de saberem usar um procedimento de contagem; o reconhecimento (conjunto para palavra) parece surgir antes da criação (palavra para conjunto), sobretudo no 3. Há "acordo considerável, mas não unânime" de que a fase de subitizing é a base da fase de contagem.
- Limitações: amostra pequena de 3 anos, tarefas de laboratório, sets de 1 a 3; não é um estudo de jogos.
- Aplicação: começar com 1–3 objetos com reconhecimento imediato ("quantos coconuts?") antes de exigir "dá-me 3"; só depois introduzir contagem com toque a cada objeto (correspondência um-a-um) e a regra "o último número diz quantos são".
- Classificação: [EVIDÊNCIA] (estudo empírico) para a progressão; mecânica concreta [HIPÓTESE DE DESIGN].

### Tema C. Vocabulário e L2 com imagem + áudio

**C1. Meta-análise L1 + imagem em vocabulário L2 multimédia**
- Fonte: Zhang, C., Sala, G., Gobet, F. (2025). *Effectiveness of L1 and pictures in multimedia conditions on learning second-language vocabulary: a meta-analysis*. Educational Research Review, 47. https://researchonline.lse.ac.uk/id/eprint/127744 (só a página do repositório/resumo).
- Data: aceite em 22 de março de 2025.
- Faixa etária: não indicada no resumo; os 2056 participantes não vêm descritos por idade.
- Conclusão: condição mista (palavra L1 + imagem) superou só L1 (g = 0,334) e só imagem (g = 0,350) em testes imediatos; em testes diferidos a vantagem sobre só imagem foi marginal (g = 0,271; p = 0,067). Sem moderadores significativos.
- Limitações: o resumo não menciona áudio nem idade; resultado diferido não significativo; só resumo lido.
- Aplicação: mostrar a palavra em português junto à imagem; para inglês opcional, mostrar a palavra inglesa com imagem e a palavra em português. Áudio por voz gravada para quem ainda não lê: sem evidência confirmada aqui, mantém-se como [HIPÓTESE DE DESIGN] porque as crianças de 4–5 anos não leem.
- Classificação: [EVIDÊNCIA] parcial.

**C2. Hirsh-Pasek et al., apps "educativas" (ver também tema D)** — o pilar "significativo" (ligar a algo conhecido) suporta o uso de vocabulário do dia-a-dia local.

### Tema D. Jogos educativos digitais e aprendizagem baseada no jogo

**D1. Clark, Tanner-Smith & Killingsworth, meta-análise de jogos digitais**
- Fonte: *Digital Games, Design, and Learning: A Systematic Review and Meta-Analysis*. Review of Educational Research, 86(1), 79–122. https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544 (aberta; li os primeiros 100 000 caracteres de 169 000). Resumo SRI de 2014: https://sri.com/publication/digital-games-design-and-learning-a-systematic-review-and-meta-analysis-executive-summary/
- Data: março de 2016 (pesquisa de literatura em setembro de 2012; estudos de 2000 a 2012).
- Faixa etária: K-16, participantes de 6 a 25 anos. **Não inclui pré-escolares.**
- Conclusão: jogos vs. condições sem jogo: g = 0,33 (57 estudos); versões "aumentadas" vs. padrão: g = 0,34 (20 estudos). Efeitos maiores com várias sessões do que numa só; maiores com jogo individual não competitivo ou com competição de equipas do que com competição individual; **menores em jogos com maior contextualização** (realismo visual, profundidade de história); apoio do professor associou-se a efeitos maiores.
- Limitações: muitos estudos quase-experimentais; subgrupos com poucos estudos; moderadores são associações, não causalidade; só artigos que chamam "jogo" ao ambiente; estudos até 2012.
- Aplicação: manter o visual voxel simples e o enredo mínimo para não competir com a aprendizagem; evitar competição individual; prever jogo em várias sessões curtas; sugerir envolvimento do adulto.
- Classificação: [EVIDÊNCIA] (limitada a 6+ anos).

**D2. Hirsh-Pasek et al., quatro pilares**
- Fonte: Hirsh-Pasek, K., Zosh, J. M., Golinkoff, R. M., Gray, J. H., Robb, M. B., Kaufman, J. (2015). *Putting Education in "Educational" Apps: Lessons From the Science of Learning*. Psychological Science in the Public Interest, 16(1). https://www.psychologicalscience.org/publications/educational-apps.html (página da APS, resumo; artigo completo não lido).
- Data: 13 de abril de 2015.
- Faixa etária: crianças pequenas (apps para a primeira infância).
- Conclusão: quatro pilares — envolvimento ativo ("minds-on", não apenas tocar), engagement (sem distrações paralelas), significado (ligação ao conhecimento prévio e à vida) e interação social. Apps com os quatro são "mais prováveis" de promover aprendizagem, sobretudo em contexto de exploração guiada.
- Limitações: quadro conceptual, não é teste empírico de cada app; não todas as apps precisam dos quatro; páginas de 2015, anteriores à IA e aos jogos 3D atuais.
- Aplicação: lista de verificação de design para cada missão (o que a criança pensa? o que a distrai? liga-se a algo que conhece? há momento para falar com alguém?).
- Classificação: [EVIDÊNCIA/quadro de revisão] + [HIPÓTESE DE DESIGN].

### Tema E. Motivação intrínseca, autonomia e recompensas

**E1. Ryan & Deci, Teoria da Autodeterminação**
- Fonte: Ryan, R. M. & Deci, E. L. (2000). *Self-Determination Theory and the Facilitation of Intrinsic Motivation, Social Development, and Well-Being*. American Psychologist. https://selfdeterminationtheory.org/SDT/documents/2000_RyanDeci_SDT.pdf (aberta; texto extraído).
- Data: 2000 (o ano não aparece no excerto de texto; vem da referência bibliográfica habitual, não verificada neste PDF).
- Faixa etária: geral (inclui estudos com crianças, p. ex. Anderson et al. 1976 em pré-escolares, citado na bibliografia).
- Conclusão: três necessidades psicológicas — competência, autonomia e relação. O artigo afirma que uma meta-análise (Deci, Koestner & Ryan, 1999) "confirmou que todas as recompensas tangíveis esperadas e contingentes ao desempenho minam, de forma fiável, a motivação intrínseca"; também ameaças, prazos, ordens e avaliações sob pressão a diminuem, enquanto escolha, reconhecimento de sentimentos e oportunidades de autodireção a aumentam. Dar uma justificação significativa promove a internalização.
- Limitações: artigo de revisão teórica; a questão das recompensas foi "muito debatida" (o próprio texto refere); efeitos variam com o tipo de recompensa (a meta-análise de 1999 não foi lida diretamente).
- Aplicação: recompensas devem ser informativas (revelar um animal novo, abrir uma zona do mapa) e não contingentes a "fazer mais", sem prazos nem contadores de pressão; dar sempre um modo livre.
- Classificação: [EVIDÊNCIA] (teoria + meta-análise citada) com aplicação [HIPÓTESE DE DESIGN].

**E2. Meta-análise de gamificação** — ver 0.4 (autonomia e relação melhoram; competência pouco).

### Tema F. Tempo de ecrã e uso saudável

**F1. OMS, diretrizes para menores de 5 anos**
- Fonte: *Guidelines on physical activity, sedentary behaviour and sleep for children under 5 years of age*. Genebra: OMS, 2019. Página: https://www.who.int/publications/i/item/9789241550536 (publicada a 2 de abril de 2019); texto lido do PDF https://iris.who.int/server/api/core/bitstreams/60a1cbaa-2bef-4251-9557-e52ce22112b3/content
- Faixa etária: 0–4 anos.
- Conclusão: para 3–4 anos: pelo menos 180 minutos por dia de atividade física (pelo menos 60 de intensidade moderada a vigorosa), 10–13 horas de sono, e **tempo de ecrã sedentário não superior a 1 hora, "menos é melhor"**; quando sentadas, recomenda-se leitura e contar histórias com um cuidador. Para 2 anos: não mais de 1 hora; para 1 ano: ecrã não recomendado. A definição de "ecrã sedentário" exclui jogos ativos que exijam movimento. Painel decidiu por consenso; usou GRADE.
- Limitações: não cobre 5–12 anos; evidência, segundo o texto, assente em revisões sistemáticas até 2016–2017; não discrimina conteúdo interativo educativo vs. passivo; o documento não indica como alcançar as metas.
- Aplicação: sessão sugerida curta (por exemplo, lembrete suave após 10–15 min e pausa "mexe o corpo" com movimentos reais); sem mecânicas de "continua a jogar". Para os 4 anos, o tempo total de jogo acumulado diário deve ficar bem abaixo de 1 hora, algo a comunicar aos adultos.
- Classificação: [EVIDÊNCIA/orientação oficial]; os valores dos lembretes (10–15 min) são [HIPÓTESE DE DESIGN].

**F2. AAP** — ver 0.6.

### Tema G. Controlos touch para crianças pequenas

**G1. WCAG 2.2, tamanho de alvo (mínimo)**
- Fonte: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html (aberta). Critério 2.5.8, nível AA.
- Data: WCAG 2.2 (a data não aparece no excerto lido).
- Faixa etária: não é específico de crianças; visa pessoas com limitações de destreza.
- Conclusão: alvos de ponteiro com pelo menos 24×24 px CSS, ou espaçamento suficiente; exceções (inline, essencial, etc.).
- Limitações: mínimo para adultos com dificuldades motoras, não ótimo para crianças de 4 anos.
- Aplicação: mínimo absoluto para qualquer botão.
- Classificação: [EVIDÊNCIA/norma].

**G2. WCAG 2.2, tamanho de alvo (reforçado)**
- Fonte: https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html (aberta). Critério 2.5.5, nível AAA.
- Conclusão: alvos de pelo menos 44×44 px CSS; recomenda alvos maiores para controlos frequentes, ações difíceis de desfazer e passos em sequência.
- Aplicação: botões principais (interagir, saltar, pausa) com 44 px como mínimo e idealmente maiores para os 4–5 anos (ver G3).
- Classificação: [EVIDÊNCIA/norma].

**G3. Nielsen Norman Group, desenvolvimento físico e UX para crianças**
- Fonte: Liu, F. (2018). https://www.nngroup.com/articles/children-ux-physical-development/ (aberta).
- Data: 8 de julho de 2018.
- Faixa etária: 3–12 anos (testes de usabilidade nos EUA e na China).
- Conclusão: alvos de pelo menos 2 cm × 2 cm para crianças pequenas (quatro vezes a área de 1×1 cm para adultos); aos 3–5 anos tocar, deslizar e arrastar funcionam em ecrãs táteis; toque e deslizar com movimentos largos são mais fáceis; arrastar com precisão é difícil, devendo oferecer-se o toque no destino como alternativa.
- Limitações: observação qualitativa; sem número de participantes nem estatística; o artigo não explica como derivou os 2 cm.
- Aplicação: tap-to-move como alternativa ao joystick; botões de pelo menos 2 cm no tamanho físico real; evitar gestos de precisão (pinça, duplo toque).
- Classificação: [OPINIÃO/prática de especialistas, baseada em testes informais].

**G4. MDN, `touch-action` e Pointer Events; `setPointerCapture`**
- Fontes: https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action (lida até aos primeiros 100 000 de 134 370 caracteres) e https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture (aberta).
- Data: documentação viva, sem data de publicação única.
- Conclusão: `touch-action: none` impede o navegador de fazer pan ou zoom durante um gesto personalizado, mas a MDN avisa que pode bloquear o zoom (acessibilidade); `manipulation` evita o zoom por duplo toque; sem declarar, o navegador pode enviar `pointercancel`. `setPointerCapture(pointerId)` faz com que os eventos continuem a chegar ao elemento mesmo que o ponteiro saia dos seus limites, útil para arrastar, devendo ser chamado em `pointerdown`. Ambos são "Baseline: Widely available" (touch-action desde setembro de 2019; setPointerCapture desde julho de 2020).
- Limitações: a MDN não fala de joysticks; a aplicação é inferência nossa.
- Aplicação: no joystick virtual, `touch-action: none` apenas no elemento do joystick, `setPointerCapture` no `pointerdown`, tratar `pointercancel`, e zona morta e raio máximo calculados a partir do centro; manter o resto da página com zoom permitido.
- Classificação: [EVIDÊNCIA/documentação oficial] + [HIPÓTESE DE DESIGN].

**G5. Apple HIG** — não consegui aceder (ver 0.5).

### Tema H. Privacidade infantil

**H1. COPPA (EUA), guia da FTC**
- Fonte: https://www.ftc.gov/business-guidance/resources/childrens-online-privacy-protection-rule-six-step-compliance-plan-your-business (aberta; rodapé "maio de 2026").
- Faixa etária: menores de 13 anos.
- Conclusão (segundo o resumo da ferramenta): aplica-se a serviços dirigidos a crianças que recolham dados pessoais; "informação pessoal" inclui identificadores persistentes (cookies, IP, ID de dispositivo) usados para reconhecer o utilizador ao longo do tempo; exige consentimento parental verificável, aviso, minimização e retenção limitada.
- Limitações: lei dos EUA; o resumo foi feito por ferramenta, não li o regulamento. Não verifiquei alterações recentes ao regulamento.
- Aplicação: não usar analytics de terceiros, cookies de publicidade nem IDs persistentes; guardar progresso apenas em `localStorage` no dispositivo, sem envio ao exterior.
- Classificação: [EVIDÊNCIA/regulamento de referência], aplicabilidade a Angola não existe diretamente (é referência de boas práticas).

**H2. RGPD, artigo 8.º**
- Fonte: https://gdpr-info.eu/art-8-gdpr/ (aberta; site informativo, não oficial da UE).
- Conclusão: quando o consentimento é a base legal e o serviço é oferecido diretamente a uma criança, o tratamento é lícito se a criança tiver pelo menos 16 anos; abaixo disso, requer autorização de quem detém a responsabilidade parental; os Estados-Membros podem baixar a idade, mas não abaixo dos 13.
- Limitações: não aplicável diretamente a Angola; é referência.
- Aplicação: sem tratamento de dados, não há consentimento para recolher.
- Classificação: [EVIDÊNCIA/texto legal].

**H3. Lei angolana n.º 22/11 (Proteção de Dados Pessoais)**
- Fonte: https://lex.ao/docs/assembleia-nacional/2011/lei-n-o-22-11-de-17-de-junho/ (aberta parcialmente: li os primeiros 100 000 de 123 252 caracteres).
- Data: 17 de junho de 2011.
- Conclusão: define consentimento como manifestação "livre, específica, explícita e informada" (art. 5.º a); exige finalidades "determinadas, explícitas e legítimas" (art. 9.º); limita a retenção ao necessário (art. 11.º); define dados sensíveis (art. 5.º c) e art. 13.º); no art. 25.º(4) pede informação clara "em particular quando tenha como destinatários menores". Na parte lida **não encontrei regra expressa sobre consentimento de menores**.
- Limitações: parte do texto (23 252 caracteres) não foi lida; existiu um projeto de revisão em consulta pública em 2025 (segundo resultado de pesquisa, não confirmado numa fonte aberta); não sou jurista.
- Aplicação: sem recolha de dados, política de privacidade simples em português claro, mencionando que o jogo não recolhe dados pessoais; validar com um jurista angolano antes de lançamento público.
- Classificação: [EVIDÊNCIA/texto legal], com interpretação incerta.

---

## 3. Mecânicas de jogos reconhecidos (genéricas, sem copiar IP)

**Aviso:** não abri fontes sobre nenhum destes produtos nesta sessão. Tudo o que se segue é **prática da indústria, não verificada**; serve como inspiração de mecânicas genéricas, não como evidência.

| Produto (referência) | Mecânica genérica observável (não verificada) | Ideia própria para o nosso jogo |
|---|---|---|
| Khan Academy Kids | Percurso guiado por personagens e atividades curtas por área de aprendizagem | Percurso por "expedições" curtas, com guia próprio e original |
| Toca Boca | Brincadeira aberta, sem pontuação nem derrota, com objetos reagindo ao toque | Modo livre sem objetivos, no qual tocar em coisas do mundo voxel produz reações e sons |
| ScratchJr | Programar com blocos visuais de sequência | Atividade de sequenciar 2–3 comandos para o explorador chegar a um local (pensamento sequencial) |
| Endless Alphabet | Associar palavras a pequenas animações | Palavras que "ganham vida" ao tocar na imagem, com palavra e voz |
| Minecraft Education | Mundo de blocos explorável com tarefas | Missões no mundo voxel com objetivos de aprendizagem, sem copiar nomes, personagens ou itens |

Estas observações devem ser confirmadas jogando/analisando cada produto, com data e versão, antes de serem citadas como "boas práticas".

---

## 4. Padrões a evitar (com fonte)

| Padrão | Porquê | Fonte aberta |
|---|---|---|
| Anúncios, anúncios disfarçados de recompensa ("bait and switch") | Em 20 apps populares classificadas 4+, 90% tinham anúncios e 90% tinham "sneaking", em particular anúncios como recompensa | Krahl et al., pré-publicação (arXiv:2512.17819v1, 19/12/2025), **não revista por pares**: https://arxiv.org/html/2512.17819 |
| Gamificação com "grinding" (repetir para avançar), urgência | 55% tinham "forced action", em especial gamificação e grinding; 40% "social engineering" como urgência | Mesma fonte; limitações: 20 apps gratuitas, mercado germanófono, adultos a simular crianças de 4 anos |
| Recompensas por iniciar sessão/jogar, reprodução automática, scroll infinito, marketing e recolha de dados | Descritos pela AAP como "desenhos baseados em engagement" que podem substituir sono, brincadeira e tempo de família | https://www.healthychildren.org/English/family-life/Media/Pages/helping-kids-thrive-in-a-digital-world-AAP-Policy-Explained.aspx |
| Recompensas tangíveis contingentes ao desempenho; prazos e pressão | Minam a motivação intrínseca (Deci et al. 1999, citado por Ryan & Deci 2000); tema debatido | https://selfdeterminationtheory.org/SDT/documents/2000_RyanDeci_SDT.pdf |
| Realismo visual e história densa em jogos de aprendizagem | Associados a efeitos de aprendizagem menores (associação, não causalidade) | Clark et al. 2016: https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544 |

**Streaks (sequências diárias) e recompensas aleatórias (caixas-surpresa):** não abri nenhuma fonte que as estude especificamente em crianças. O estudo de Radesky e colegas (referido nos resultados de pesquisa, "recompensas diárias que se acumulam" em apps para 3–5 anos) **não foi aberto** (ver secção 5). Evitá-las é, portanto, decisão assente na teoria SDT e nas orientações da AAP, ou seja, [HIPÓTESE DE DESIGN] apoiada por [EVIDÊNCIA] indireta.

---

## 5. Fontes que NÃO consegui abrir

| Fonte | Motivo |
|---|---|
| https://publications.aap.org/pediatrics/article-lookup/doi/10.1542/peds.2025-075320 (AAP, texto da política) | HTTP 403. Usei a página para famílias da AAP (secundária) |
| https://developer.apple.com/design/human-interface-guidelines/game-controls | Só devolveu o título (conteúdo por JavaScript) |
| https://developer.apple.com/design/human-interface-guidelines/layout | Idem; a ferramenta chegou a repetir 44×44 pt "de memória", pelo que **não o cito como da Apple** |
| https://link.springer.com/article/10.1007/s11423-023-10337-7 (texto integral de Li, Hew & Du) | Redirecionamento para autenticação. Só resumo via Crossref |
| https://pmc.ncbi.nlm.nih.gov/articles/PMC9206186/ (estudo de design manipulativo em apps) | Página de verificação do navegador |
| https://www.michiganmedicine.org/health-lab/design-tricks-commonly-used-monetize-young-childrens-app-use (Radesky et al.) | HTTP 403 |
| https://init.cise.ufl.edu/wp-content/uploads/sites/378/2017/05/Woodward-et-al-CHI2016_0.pdf (tamanho de alvo e crianças) | HTTP 500 |
| Estudos de Vatavu et al. (toque de crianças de 3–6 anos) | Aparecem só em resultados de pesquisa; não abertos |
| Texto integral de Hirsh-Pasek et al. 2015; de Deci, Koestner & Ryan 1999; de NELP 2008 (relatório completo) | Não abertos; usei páginas de resumo ou documentos que os citam |
| Páginas de apps comerciais (Khan Academy Kids, Toca Boca, ScratchJr, Endless Alphabet, Minecraft Education) | Não pesquisadas |
| Texto integral da Lei 22/11 (últimos 23 252 caracteres); legislação angolana mais recente | Não lido; não confirmei se a revisão de 2025 foi adotada |
| Evidência específica sobre crianças angolanas | Não encontrada |

---

## 6. Tabela final: Recomendação → Onde aplicar no jogo

| Recomendação | Onde aplicar no jogo | Base |
|---|---|---|
| Missões rejogáveis, sem derrota nem penalização; tentar de novo faz parte | Lógica de missões e mensagens de erro | UNICEF 2018 |
| Escolha real entre 2–3 caminhos/atividades | Menu de expedição e mapa | SDT; meta-análise gamificação |
| Feedback de competência explícito ("já sabes contar até 3") | Ecrã de fim de missão, diário do explorador | Meta-análise gamificação (competência fraca) |
| Recompensas informativas (descobrir algo), nunca por regressar ou por pressão | Sistema de coleção, desbloqueios | SDT; AAP; Krahl et al. |
| Sem streaks, sem recompensas aleatórias, sem contagem decrescente | Design de progressão | Hipótese apoiada em SDT e AAP |
| Quantidades 1–3 com reconhecimento imediato, depois contagem com um toque por objeto | Mini-jogo de contagem (4–5 anos) | Baroody et al. 2023; CDC |
| Rimas, som inicial e letras do nome, com adulto opcional | Mini-jogo de sons e letras | NELP; CDC 5 anos |
| Palavra em português + imagem; voz gravada para pré-leitores | Cartões de vocabulário, legendas de objetos | Zhang et al. 2025 (+ hipótese para áudio) |
| Visual voxel simples, enredo mínimo | Direção de arte, cutscenes | Clark et al. 2016 |
| Lista dos quatro pilares por missão | Processo de design/revisão de conteúdos | Hirsh-Pasek et al. 2015 |
| Sessões curtas (alvo 5–10 min para os mais novos), pausa com movimento corporal | Temporizador suave, ecrã de pausa | CDC 5 anos; OMS 2019 (hipótese para duração) |
| Não reproduzir níveis automaticamente; convite a jogar com um adulto | Transições de missão, ecrã inicial | AAP |
| Botões principais ≥ 44 px CSS e, para 4–5 anos, ≈ 2 cm físicos | CSS de botões e HUD | WCAG 2.5.5; NN/g |
| Tap-to-move como alternativa ao joystick | Controlos de movimento | NN/g |
| Joystick: `touch-action: none` só no elemento, `setPointerCapture`, tratar `pointercancel` | Código do joystick virtual | MDN |
| Zero dados pessoais, sem analytics de terceiros, progresso só em `localStorage` | Arquitetura, política de privacidade | COPPA, RGPD art. 8, Lei 22/11 |
| Validação jurídica local antes do lançamento | Processo de publicação | Limitação do tema H |
| Testar com crianças angolanas reais e adultos cuidadores | Plano de testes de usabilidade | Ausência de evidência local |
