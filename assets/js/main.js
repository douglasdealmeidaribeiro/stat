(function () {
  "use strict";

  const root = location.pathname.includes("/pages/") ? "../" : "";
  const topicPath = (slug) => `${root}pages/${slug}.html`;

  const topics = [
    {
      slug: "variaveis",
      title: "Dados e Classificação das Variáveis",
      objective: "Reconhecer tipos de dados e classificar variáveis para escolher análises adequadas.",
      concept: "Variáveis descrevem características observadas em clientes, produtos, processos ou períodos. A classificação indica quais resumos e gráficos fazem sentido.",
      examples: ["Forma de pagamento: qualitativa nominal.", "Nível de satisfação: qualitativa ordinal.", "Número de vendas: quantitativa discreta.", "Faturamento: quantitativa contínua."],
      formulas: ["Qualitativa nominal: categorias sem ordem.", "Qualitativa ordinal: categorias com ordem.", "Quantitativa discreta: contagens inteiras.", "Quantitativa contínua: medidas em escala."],
      steps: ["Identifique o que está sendo medido.", "Verifique se os valores são categorias ou números.", "Se houver categorias, avalie se existe ordem.", "Se houver números, diferencie contagem de medida."],
      exercises: ["Classifique: canal de venda, número de reclamações, prazo de entrega e ticket médio.", "Explique por que satisfação de 1 a 5 pode ser tratada com cuidado como ordinal."],
      tips: "Classificar corretamente evita médias sem sentido e gráficos inadequados. Em relatórios executivos, explicite a natureza da variável antes da conclusão."
    },
    {
      slug: "frequencias",
      title: "Distribuições de Frequências",
      objective: "Construir tabelas de frequência para resumir padrões de ocorrência.",
      concept: "Uma distribuição de frequências mostra quantas vezes cada valor aparece, sua participação relativa e a acumulação ao longo dos valores.",
      examples: ["Pedidos por canal de venda.", "Reclamações por motivo.", "Clientes por região.", "Notas de satisfação por faixa."],
      formulas: ["fr = f / n", "percentual = fr × 100", "frequência acumulada = soma progressiva das frequências"],
      steps: ["Cole ou organize os dados.", "Conte as ocorrências de cada valor.", "Divida cada frequência pelo total.", "Interprete concentrações e valores raros."],
      exercises: ["Monte a frequência de formas de pagamento de uma loja.", "Identifique o motivo de reclamação que deve ser priorizado."],
      tips: "Use frequências para enxergar concentração de demanda, gargalos e preferências antes de avançar para modelos mais complexos."
    },
    {
      slug: "graficos",
      title: "Principais Tipos de Gráficos",
      objective: "Escolher gráficos coerentes com a pergunta e o tipo de variável.",
      concept: "Gráficos traduzem padrões para leitura rápida. A escolha depende de comparação, composição, evolução temporal ou distribuição.",
      examples: ["Barras para vendas por canal.", "Pizza para composição com poucas categorias.", "Linhas para receita mensal.", "Histograma para distribuição de ticket."],
      formulas: ["Não há fórmula única: o foco é correspondência entre pergunta, variável e visualização."],
      steps: ["Defina a pergunta gerencial.", "Identifique se deseja comparar, acompanhar ou mostrar composição.", "Escolha o gráfico mais simples que responda à pergunta.", "Revise escala, rótulos e interpretação."],
      exercises: ["Escolha um gráfico para comparar satisfação por região.", "Explique por que pizza não é ideal para muitas categorias."],
      tips: "Um bom gráfico reduz ambiguidade. Evite efeitos visuais que dificultem comparar valores."
    },
    {
      slug: "descritiva",
      title: "Medidas de Estatística Descritiva",
      objective: "Calcular e interpretar medidas de posição, dispersão e forma.",
      concept: "A estatística descritiva resume um conjunto de dados com medidas como média, mediana, desvio padrão, quartis e coeficiente de variação.",
      examples: ["Ticket médio por cliente.", "Prazo médio de entrega.", "Variabilidade de vendas diárias.", "Distribuição de notas de satisfação."],
      formulas: ["média = soma dos valores / n", "variância amostral = Σ(x - média)² / (n - 1)", "CV = desvio padrão / média × 100"],
      steps: ["Limpe os dados e confirme a unidade.", "Calcule posição central.", "Calcule dispersão.", "Compare média e mediana para indícios de assimetria.", "Traduza o resultado em risco ou oportunidade."],
      exercises: ["Calcule média e mediana de tickets de venda.", "Explique quando a mediana é melhor que a média."],
      tips: "A média pode esconder dispersão. Sempre combine posição central com uma medida de variabilidade."
    },
    {
      slug: "correlacao-regressao",
      title: "Correlação e Regressão Linear Simples",
      objective: "Medir associação linear e ajustar uma reta para estimar uma variável a partir de outra.",
      concept: "Correlação mede força e direção da associação linear. Regressão estima uma reta que descreve a relação média entre X e Y.",
      examples: ["Investimento em marketing e vendas.", "Prazo de entrega e satisfação.", "Preço e demanda.", "Horas de treinamento e produtividade."],
      formulas: ["r = cov(X,Y) / (sX × sY)", "Y = b0 + b1X", "R² = proporção da variação explicada pelo modelo linear"],
      steps: ["Cole pares X e Y.", "Calcule r.", "Ajuste a reta.", "Avalie R² e o gráfico de dispersão.", "Verifique plausibilidade antes de recomendar ação."],
      exercises: ["Interprete r = 0,82 em uma campanha de marketing.", "Explique por que correlação não prova causalidade."],
      tips: "Use regressão para apoio à decisão, mas investigue variáveis omitidas, sazonalidade e desenho da coleta."
    },
    {
      slug: "probabilidade",
      title: "Introdução à Probabilidade",
      objective: "Aplicar regras básicas de probabilidade a eventos empresariais.",
      concept: "Probabilidade quantifica incerteza. Eventos podem ser complementares, unidos, intersectados ou condicionais.",
      examples: ["Inadimplência de cliente.", "Conversão de venda.", "Produto com defeito.", "Pedido entregue fora do prazo."],
      formulas: ["P(Aᶜ) = 1 - P(A)", "P(A ∪ B) = P(A) + P(B) - P(A ∩ B)", "P(A | B) = P(A ∩ B) / P(B)"],
      steps: ["Defina os eventos.", "Estime probabilidades com dados ou premissas.", "Aplique a regra adequada.", "Interprete o risco para a decisão."],
      exercises: ["Calcule a chance de cliente converter ou pedir desconto.", "Interprete P(inadimplência | atraso anterior)."],
      tips: "Probabilidades condicionais ajudam a segmentar risco e priorizar ações preventivas."
    },
    {
      slug: "distribuicoes-discretas",
      title: "Distribuições Discretas de Probabilidade",
      objective: "Modelar contagens e sucessos por Bernoulli, Binomial e Poisson.",
      concept: "Distribuições discretas descrevem variáveis que assumem valores contáveis, como sucesso/fracasso, número de conversões ou reclamações.",
      examples: ["Conversão de lead em venda.", "Defeitos em lote.", "Chamadas por hora.", "Reclamações por dia."],
      formulas: ["Bernoulli: P(X=1)=p", "Binomial: C(n,x)pˣ(1-p)ⁿ⁻ˣ", "Poisson: e^-λ λˣ / x!"],
      steps: ["Identifique se há tentativas fixas ou contagem por intervalo.", "Informe os parâmetros.", "Calcule probabilidade pontual e acumulada.", "Compare com limites operacionais."],
      exercises: ["Calcule a chance de 5 conversões em 20 leads.", "Use Poisson para avaliar reclamações diárias."],
      tips: "Essas distribuições ajudam a dimensionar atendimento, controlar qualidade e estimar metas realistas."
    },
    {
      slug: "distribuicoes-continuas",
      title: "Distribuições Contínuas de Probabilidade",
      objective: "Usar Uniforme, Exponencial e Normal para variáveis contínuas.",
      concept: "Distribuições contínuas modelam medidas como tempo, valor, peso, prazo e desempenho. A probabilidade de intervalos é mais útil que a de pontos exatos.",
      examples: ["Tempo até atendimento.", "Ticket médio individual.", "Prazo de entrega.", "Tempo entre falhas."],
      formulas: ["Uniforme: probabilidade proporcional ao comprimento do intervalo.", "Exponencial: P(T ≤ t)=1-e^-λt", "Normal: Z=(X-μ)/σ"],
      steps: ["Escolha o modelo pelo fenômeno.", "Informe média, desvio ou taxa.", "Calcule intervalo ou acumulada.", "Interprete probabilidade como risco ou nível de serviço."],
      exercises: ["Calcule a chance de prazo ficar abaixo de 8 dias.", "Interprete o escore Z de uma venda acima da média."],
      tips: "A normal é útil, mas não automática. Verifique se a variável é aproximadamente simétrica e sem limites fortes."
    },
    {
      slug: "amostragem",
      title: "Amostragem",
      objective: "Entender população, amostra, parâmetro, estatística e métodos de seleção.",
      concept: "Amostragem permite estudar uma parte da população para estimar características do todo. O método de seleção influencia viés e precisão.",
      examples: ["Pesquisa de satisfação com clientes.", "Auditoria de pedidos.", "Inspeção de qualidade.", "Pesquisa interna de clima."],
      formulas: ["Parâmetro descreve a população.", "Estatística descreve a amostra.", "Amostra probabilística reduz viés de seleção."],
      steps: ["Defina a população-alvo.", "Escolha o método de seleção.", "Determine tamanho e critérios.", "Documente limitações da amostra."],
      exercises: ["Compare amostragem simples e estratificada para clientes por região.", "Explique risco de entrevistar apenas clientes recentes."],
      tips: "A amostra precisa representar a decisão que será tomada. Uma coleta conveniente pode ser rápida, mas enviesada."
    },
    {
      slug: "intervalos",
      title: "Estimativa por Intervalos",
      objective: "Construir intervalos de confiança para médias e proporções.",
      concept: "Intervalos expressam incerteza ao redor de uma estimativa amostral. Eles são mais informativos do que um único número.",
      examples: ["Ticket médio esperado.", "Proporção de clientes satisfeitos.", "Taxa de defeitos.", "Tempo médio de entrega."],
      formulas: ["IC média: x̄ ± z × s/√n", "IC proporção: p̂ ± z × √(p̂(1-p̂)/n)", "margem de erro = z × erro padrão"],
      steps: ["Informe estimativa amostral.", "Escolha nível de confiança.", "Calcule erro padrão e margem.", "Apresente limites e interpretação."],
      exercises: ["Interprete IC 95% para ticket médio entre R$ 176 e R$ 192.", "Explique por que aumentar n reduz margem de erro."],
      tips: "Use intervalos em apresentações executivas para mostrar precisão da estimativa e evitar falsa certeza."
    },
    {
      slug: "testes-hipoteses",
      title: "Testes de Hipóteses",
      objective: "Avaliar evidências contra uma hipótese de referência em média ou proporção.",
      concept: "Testes de hipóteses comparam dados amostrais a uma hipótese nula. O valor-p resume a compatibilidade dos dados com H0.",
      examples: ["Ticket médio acima da meta.", "Taxa de reclamações menor que 5%.", "Satisfação diferente do trimestre anterior.", "Conversão após campanha."],
      formulas: ["z média = (x̄ - μ0)/(s/√n)", "z proporção = (p̂ - p0)/√(p0(1-p0)/n)", "rejeitar H0 se valor-p < α"],
      steps: ["Defina H0 e H1.", "Escolha alpha e tipo de teste.", "Calcule estatística e valor-p.", "Decida e traduza para linguagem gerencial."],
      exercises: ["Teste se uma meta de conversão de 30% foi superada.", "Explique diferença entre rejeitar e não rejeitar H0."],
      tips: "Não confunda significância estatística com relevância prática. Uma diferença pode ser estatisticamente detectável e ainda pouco útil."
    },
    {
      slug: "tamanho-amostra",
      title: "Determinação do Tamanho da Amostra",
      objective: "Calcular o tamanho mínimo de amostra para estimar média ou proporção.",
      concept: "O tamanho da amostra depende do nível de confiança, margem de erro, variabilidade esperada e, quando aplicável, tamanho da população.",
      examples: ["Pesquisa de satisfação.", "Auditoria de qualidade.", "Estimativa de ticket médio.", "Pesquisa de intenção de compra."],
      formulas: ["n média = (zσ/E)²", "n proporção = z²p(1-p)/E²", "correção finita: n = n0 / (1 + (n0 - 1)/N)"],
      steps: ["Defina confiança e margem de erro.", "Estime desvio ou proporção.", "Informe população se for limitada.", "Arredonde n para cima."],
      exercises: ["Calcule n para margem de 5% e confiança de 95%.", "Explique por que margem menor exige amostra maior."],
      tips: "Amostras muito pequenas podem economizar coleta, mas aumentam incerteza e risco de decisão ruim."
    }
  ];

  const projectRows = [
    ["Jan", "Sudeste", "Site", 420, "R$ 178,40", 4.3, 3.2, 8],
    ["Fev", "Sul", "Loja", 310, "R$ 164,10", 4.1, 4.0, 6],
    ["Mar", "Nordeste", "Marketplace", 275, "R$ 151,80", 3.8, 5.4, 12],
    ["Abr", "Centro-Oeste", "WhatsApp", 198, "R$ 190,30", 4.5, 2.8, 3],
    ["Mai", "Norte", "Site", 232, "R$ 169,90", 3.9, 5.1, 10]
  ];

  function nav() {
    const header = document.getElementById("site-header");
    if (!header) return;
    header.innerHTML = `<nav class="nav" aria-label="Navegação principal">
      <a class="brand" href="${root}index.html"><img src="${root}assets/img/logo.svg" alt=""><span>Estatística Empresarial</span></a>
      <button class="nav__toggle" type="button" aria-label="Abrir menu" aria-expanded="false">☰</button>
      <div class="nav__links">
        <a href="${root}index.html">Início</a>
        <a href="${root}curso.html">Curso</a>
        <div class="dropdown">
          <button class="dropdown__button" type="button">Aulas</button>
          <div class="dropdown__menu">
            ${topics.map((topic, i) => `<a href="${topicPath(topic.slug)}"><small>${String(i + 1).padStart(2, "0")}</small><span>${topic.title}</span></a>`).join("")}
          </div>
        </div>
        <a href="${root}exercicios.html">Exercícios</a>
        <a href="${root}projeto-final.html">Projeto final</a>
        <a href="${root}referencias.html">Referências</a>
        <a href="${root}sobre.html">Sobre</a>
      </div>
    </nav>`;
    const navEl = header.querySelector(".nav");
    const toggle = header.querySelector(".nav__toggle");
    const dropdown = header.querySelector(".dropdown");
    toggle.addEventListener("click", () => {
      const open = navEl.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    dropdown.querySelector(".dropdown__button").addEventListener("click", () => dropdown.classList.toggle("is-open"));
    document.addEventListener("click", (event) => {
      if (!dropdown.contains(event.target)) dropdown.classList.remove("is-open");
    });
  }

  function footer() {
    const node = document.getElementById("site-footer");
    if (!node) return;
    node.innerHTML = `<div class="footer-inner">
      <div><strong>Estatística para Tomada de Decisão Empresarial</strong><p>Desenvolvido pelo Professor Douglas de Almeida Ribeiro para apoiar o ensino e a aprendizagem por meio de conceitos, exemplos e simulações interativas.</p></div>
      <div class="footer-links"><a href="${root}curso.html">Curso</a><a href="${root}exercicios.html">Exercícios</a><a href="${root}projeto-final.html">Projeto final</a><a href="${root}sobre.html">Sobre</a></div>
    </div>`;
  }

  function moduleCards() {
    const node = document.getElementById("module-cards");
    if (!node) return;
    node.innerHTML = topics.map((topic, i) => `<a class="module-card" href="${topicPath(topic.slug)}">
      <div><small>Módulo ${String(i + 1).padStart(2, "0")}</small><h3>${topic.title}</h3><p>${topic.objective}</p></div>
      <span class="tag">Abrir aula</span>
    </a>`).join("");
  }

  function courseOutline() {
    const node = document.getElementById("course-outline");
    if (!node) return;
    node.innerHTML = topics.map((topic, i) => `<div class="outline-item">
      <strong>${i + 1}</strong>
      <div><h3>${topic.title}</h3><p>${topic.objective}</p></div>
      <a class="button button--subtle" href="${topicPath(topic.slug)}">Estudar</a>
    </div>`).join("");
  }

  function list(items) {
    return `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
  }

  function renderTopic() {
    const node = document.getElementById("topic-page");
    if (!node) return;
    const slug = document.body.dataset.topic;
    const topic = topics.find((item) => item.slug === slug);
    if (!topic) {
      node.innerHTML = `<section class="page-hero"><h1>Aula não encontrada</h1></section>`;
      return;
    }
    const index = topics.findIndex((item) => item.slug === slug);
    const prev = topics[index - 1];
    const next = topics[index + 1];
    node.innerHTML = `<section class="page-hero">
        <p class="eyebrow">Módulo ${String(index + 1).padStart(2, "0")}</p>
        <h1>${topic.title}</h1>
        <p>${topic.objective}</p>
      </section>
      <section class="content-layout">
        <aside class="progress-panel">
          <h2>Progresso</h2>
          <div class="progress-bar"><span style="width:${((index + 1) / topics.length) * 100}%"></span></div>
          <p>${index + 1} de ${topics.length} módulos concluíveis nesta trilha.</p>
          <div class="tag-list"><span class="tag">Conceito</span><span class="tag">Exemplo</span><span class="tag">Simulador</span></div>
        </aside>
        <div class="topic-grid">
          <article class="topic-block"><h2>Explicação conceitual</h2><p>${topic.concept}</p></article>
          <article class="topic-block"><h2>Exemplos empresariais</h2>${list(topic.examples)}</article>
          <article class="topic-block"><h2>Fórmulas principais</h2><div class="formula-grid">${topic.formulas.map((formula) => `<div class="formula">${formula}</div>`).join("")}</div></article>
          <article class="topic-block"><h2>Passo a passo de resolução</h2><ol>${topic.steps.map((step) => `<li>${step}</li>`).join("")}</ol></article>
          <article class="topic-block"><h2>Exercícios propostos</h2>${list(topic.exercises)}</article>
          <div id="simulator-slot"></div>
          <article class="topic-block topic-block--accent"><h2>Interpretação e decisão</h2><p>${topic.tips}</p></article>
          <nav class="topic-nav">
            ${prev ? `<a class="button button--ghost" href="${topicPath(prev.slug)}">Aula anterior</a>` : `<a class="button button--ghost" href="${root}curso.html">Voltar ao curso</a>`}
            ${next ? `<a class="button button--primary" href="${topicPath(next.slug)}">Próxima aula</a>` : `<a class="button button--primary" href="${root}projeto-final.html">Ir para o projeto final</a>`}
          </nav>
        </div>
      </section>`;
    window.Simuladores.render(slug, document.getElementById("simulator-slot"));
  }

  function exerciseBank() {
    const node = document.getElementById("exercise-bank");
    if (!node) return;
    node.innerHTML = topics.map((topic, index) => `<article class="exercise-card">
      <h2>${index + 1}. ${topic.title}</h2>
      <div class="exercise-list">
        <div class="exercise-item"><p><strong>Questão objetiva:</strong> ${topic.exercises[0]}</p><div class="field"><label>Resposta curta</label><input type="text" data-answer="livre" placeholder="Digite sua resposta"></div><button class="button button--subtle" type="button" data-feedback>Verificar</button><p class="feedback"></p></div>
        <div class="exercise-item"><p><strong>Interpretação:</strong> ${topic.exercises[1]}</p><div class="field"><label>Comentário gerencial</label><textarea placeholder="Explique a decisão que os dados apoiam"></textarea></div><p>Compare sua resposta com a dica da aula: ${topic.tips}</p></div>
      </div>
    </article>`).join("");
    node.addEventListener("click", (event) => {
      if (!event.target.matches("[data-feedback]")) return;
      const item = event.target.closest(".exercise-item");
      const input = item.querySelector("input");
      const feedback = item.querySelector(".feedback");
      feedback.textContent = input.value.trim().length > 4 ? "Boa tentativa. Revise se sua resposta cita tipo de variável, cálculo ou interpretação, conforme o módulo." : "Escreva uma resposta um pouco mais completa antes de conferir.";
      feedback.style.color = input.value.trim().length > 4 ? "var(--success)" : "var(--danger)";
    });
  }

  function projectPreview() {
    const node = document.getElementById("project-data-preview");
    if (!node) return;
    node.innerHTML = projectRows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("");
  }

  nav();
  footer();
  moduleCards();
  courseOutline();
  renderTopic();
  exerciseBank();
  projectPreview();
})();
