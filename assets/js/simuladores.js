(function (global) {
  "use strict";

  const S = global.Stats;
  const C = global.PortalCharts;
  const fmt = (value, digits = 4) => Number.isFinite(value) ? S.round(value, digits).toLocaleString("pt-BR") : "n/d";
  const pct = (value, digits = 2) => Number.isFinite(value) ? `${fmt(value * 100, digits)}%` : "n/d";

  function parseNumbers(text) {
    return String(text || "")
      .split(/[\n,;]+/)
      .map((item) => Number(item.trim().replace(",", ".")))
      .filter(Number.isFinite);
  }

  function parseTokens(text) {
    return String(text || "")
      .split(/[\n,;]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function parsePairs(text) {
    return String(text || "")
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [x, y] = line.split(/[;,]+/).map((part) => Number(part.trim().replace(",", ".")));
        return { x, y };
      })
      .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));
  }

  function setResult(id, html, type = "") {
    const box = document.getElementById(id);
    if (!box) return;
    box.className = `result-box ${type}`.trim();
    box.innerHTML = html;
  }

  function error(id, message) {
    setResult(id, `<strong>Revise os dados:</strong> ${message}`, "error-box");
  }

  function table(headers, rows) {
    return `<div class="table-wrap"><table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }

  function actionButtons(resultId, csvGetter) {
    return `<div class="button-row">
      <button class="button button--subtle" type="button" data-copy="${resultId}">Copiar resultado</button>
      ${csvGetter ? `<button class="button button--ghost" type="button" data-csv="${csvGetter}">Baixar CSV</button>` : ""}
      <button class="button button--ghost" type="button" data-clear="${resultId}">Limpar dados</button>
    </div>`;
  }

  function wireUtilityButtons(root) {
    root.addEventListener("click", (event) => {
      const copyId = event.target.dataset.copy;
      const clearId = event.target.dataset.clear;
      const csvKey = event.target.dataset.csv;
      if (copyId) {
        const text = document.getElementById(copyId)?.innerText || "";
        navigator.clipboard?.writeText(text);
        event.target.textContent = "Copiado";
        setTimeout(() => event.target.textContent = "Copiar resultado", 1200);
      }
      if (clearId) {
        const box = document.getElementById(clearId);
        if (box) box.innerHTML = "";
      }
      if (csvKey && global.SimulatorCsv?.[csvKey]) {
        downloadCsv(`${csvKey}.csv`, global.SimulatorCsv[csvKey]());
      }
    });
  }

  function downloadCsv(filename, content) {
    const blob = new Blob(["\ufeff" + content], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 800);
  }

  function renderShell(container, title, intro, formHtml, resultId) {
    container.innerHTML = `<section class="simulator">
      <h2>${title}</h2>
      <p>${intro}</p>
      ${formHtml}
      <div id="${resultId}" class="result-box" aria-live="polite"></div>
    </section>`;
    wireUtilityButtons(container);
  }

  function variaveis(container) {
    renderShell(container, "Classificador de variáveis", "Informe uma variável empresarial e marque suas características para obter uma classificação didática.", `
      <div class="simulator__grid">
        <div class="field"><label>Nome da variável</label><input id="var-name" value="Satisfação do cliente"></div>
        <div class="field"><label>Valores possíveis</label><input id="var-values" value="Muito insatisfeito, Insatisfeito, Neutro, Satisfeito"></div>
        <div class="field"><label>Tipo de resposta</label><select id="var-kind"><option value="texto">Categorias ou nomes</option><option value="numero">Números</option></select></div>
        <div class="field"><label>Existe ordem natural?</label><select id="var-order"><option value="sim">Sim</option><option value="nao">Não</option></select></div>
        <div class="field"><label>Contagem ou medida?</label><select id="var-measure"><option value="contagem">Contagem inteira</option><option value="medida">Medida com casas decimais</option></select></div>
      </div>
      <div class="button-row"><button class="button button--primary" id="classify-var" type="button">Classificar</button></div>`, "var-result");
    document.getElementById("classify-var").addEventListener("click", () => {
      const name = document.getElementById("var-name").value || "Variável";
      const kind = document.getElementById("var-kind").value;
      const order = document.getElementById("var-order").value;
      const measure = document.getElementById("var-measure").value;
      const classification = kind === "texto" ? (order === "sim" ? "qualitativa ordinal" : "qualitativa nominal") : (measure === "contagem" ? "quantitativa discreta" : "quantitativa contínua");
      setResult("var-result", `<h3>${name}: ${classification}</h3><p>Use essa classificação para escolher tabelas, gráficos e medidas adequadas. Exemplo: forma de pagamento é nominal; satisfação é ordinal; número de vendas é discreta; faturamento é contínua.</p>${actionButtons("var-result")}`, "success-box");
    });
  }

  function frequencias(container) {
    global.SimulatorCsv = global.SimulatorCsv || {};
    let csvRows = "";
    renderShell(container, "Tabela de frequências", "Cole dados qualitativos ou quantitativos simples separados por vírgula, ponto e vírgula ou linha.", `
      <div class="field"><label>Dados</label><textarea id="freq-data">Pix, Cartão, Pix, Boleto, Cartão, Pix, Cartão, Pix, Boleto</textarea></div>
      <div class="button-row"><button class="button button--primary" id="calc-freq" type="button">Gerar tabela</button></div>`, "freq-result");
    document.getElementById("calc-freq").addEventListener("click", () => {
      const values = parseTokens(document.getElementById("freq-data").value);
      if (!values.length) return error("freq-result", "cole ao menos um valor.");
      const counts = new Map();
      values.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
      let cumulative = 0;
      const rows = [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], "pt-BR", { numeric: true })).map(([value, count]) => {
        cumulative += count;
        return [value, count, fmt(count / values.length, 4), pct(count / values.length), cumulative];
      });
      csvRows = ["Valor,Freq. absoluta,Freq. relativa,Percentual,Acumulada", ...rows.map((row) => row.join(","))].join("\n");
      global.SimulatorCsv.frequencias = () => csvRows;
      setResult("freq-result", `<h3>Resumo de ${values.length} observações</h3>${table(["Valor", "Freq. absoluta", "Freq. relativa", "Percentual", "Acumulada"], rows)}<p>Itens com maior frequência merecem atenção operacional: podem indicar preferência de clientes, concentração de demanda ou fonte recorrente de problemas.</p>${actionButtons("freq-result", "frequencias")}`, "success-box");
    });
  }

  function graficos(container) {
    renderShell(container, "Gerador de gráficos", "Informe categorias e valores para comparar canais, regiões, produtos ou períodos.", `
      <div class="simulator__grid">
        <div class="field"><label>Categorias</label><textarea id="chart-labels">Loja, Site, Marketplace, WhatsApp</textarea></div>
        <div class="field"><label>Valores</label><textarea id="chart-values">120, 180, 95, 140</textarea></div>
        <div class="field"><label>Tipo de gráfico</label><select id="chart-type"><option value="bar">Colunas</option><option value="horizontal">Barras</option><option value="pie">Pizza</option><option value="line">Linhas</option><option value="histogram">Histograma</option></select></div>
      </div>
      <div class="button-row"><button class="button button--primary" id="build-chart" type="button">Gerar gráfico</button></div>
      <div class="chart-box"><canvas id="topic-chart"></canvas></div>`, "chart-result");
    document.getElementById("build-chart").addEventListener("click", () => {
      const labels = parseTokens(document.getElementById("chart-labels").value);
      const values = parseNumbers(document.getElementById("chart-values").value);
      if (!labels.length || labels.length !== values.length) return error("chart-result", "categorias e valores precisam ter a mesma quantidade.");
      const type = document.getElementById("chart-type").value;
      let advice = "Barras e colunas são boas para comparar categorias.";
      if (type === "histogram") {
        const min = Math.min(...values);
        const max = Math.max(...values);
        const bins = Math.min(6, Math.max(3, Math.ceil(Math.sqrt(values.length))));
        const width = (max - min || 1) / bins;
        const counts = Array.from({ length: bins }, () => 0);
        values.forEach((value) => {
          const index = Math.min(bins - 1, Math.floor((value - min) / width));
          counts[index] += 1;
        });
        const histLabels = counts.map((_, i) => `${fmt(min + i * width, 1)} a ${fmt(min + (i + 1) * width, 1)}`);
        C.bar("topic-chart", histLabels, counts, "Frequência");
        advice = "Histograma é adequado para visualizar a distribuição de valores numéricos, como ticket, prazo ou idade.";
      } else if (type === "pie") {
        C.pie("topic-chart", labels, values);
        advice = "Pizza é útil para composição percentual com poucas categorias.";
      } else if (type === "line") {
        C.line("topic-chart", labels, values, "Série");
        advice = "Linhas são melhores para evolução temporal.";
      } else {
        C.bar("topic-chart", labels, values, "Valores", type === "horizontal");
      }
      setResult("chart-result", `<h3>Orientação</h3><p>${advice} Em decisões gerenciais, prefira o gráfico que permite comparar diferenças sem esforço visual.</p>${actionButtons("chart-result")}`, "success-box");
    });
  }

  function descritiva(container) {
    renderShell(container, "Calculadora descritiva", "Cole uma lista numérica para obter medidas de posição, dispersão e forma.", `
      <div class="field"><label>Valores numéricos</label><textarea id="desc-data">120, 135, 128, 142, 160, 158, 149, 151, 170, 166</textarea></div>
      <div class="button-row"><button class="button button--primary" id="calc-desc" type="button">Calcular medidas</button></div>`, "desc-result");
    document.getElementById("calc-desc").addEventListener("click", () => {
      try {
        const data = parseNumbers(document.getElementById("desc-data").value);
        if (data.length < 2) throw new Error("informe ao menos dois números.");
        const q = S.quartis(data);
        const mode = S.moda(data);
        const rows = [
          ["Média", fmt(S.media(data))], ["Mediana", fmt(S.mediana(data))], ["Moda", mode.length ? mode.map((v) => fmt(v)).join(", ") : "Sem moda"],
          ["Mínimo", fmt(Math.min(...data))], ["Máximo", fmt(Math.max(...data))], ["Amplitude", fmt(Math.max(...data) - Math.min(...data))],
          ["Variância amostral", fmt(S.varianciaAmostral(data))], ["Desvio padrão amostral", fmt(S.desvioPadraoAmostral(data))], ["Coeficiente de variação", `${fmt(S.coeficienteVariacao(data), 2)}%`],
          ["Q1 / Q2 / Q3", `${fmt(q.q1)} / ${fmt(q.q2)} / ${fmt(q.q3)}`], ["Assimetria aprox.", fmt(S.assimetria(data))], ["Curtose aprox.", fmt(S.curtose(data))]
        ];
        const cv = S.coeficienteVariacao(data);
        const interpretation = cv < 15 ? "baixa variabilidade" : cv < 30 ? "variabilidade moderada" : "alta variabilidade";
        setResult("desc-result", `${table(["Medida", "Resultado"], rows)}<p>Interpretação empresarial: o conjunto apresenta ${interpretation}. Quanto maior o CV, mais cuidado a gestão deve ter ao usar apenas a média como referência.</p>${actionButtons("desc-result")}`, "success-box");
      } catch (err) { error("desc-result", err.message); }
    });
  }

  function regressao(container) {
    renderShell(container, "Correlação e regressão", "Informe pares X;Y, por exemplo investimento em marketing e vendas.", `
      <div class="field"><label>Pares X;Y</label><textarea id="reg-data">10;120
12;132
15;150
18;166
20;185
22;188</textarea><small>Um par por linha.</small></div>
      <div class="button-row"><button class="button button--primary" id="calc-reg" type="button">Calcular</button></div>
      <div class="chart-box"><canvas id="reg-chart"></canvas></div>`, "reg-result");
    document.getElementById("calc-reg").addEventListener("click", () => {
      try {
        const points = parsePairs(document.getElementById("reg-data").value);
        if (points.length < 2) throw new Error("informe ao menos dois pares válidos.");
        const x = points.map((p) => p.x);
        const y = points.map((p) => p.y);
        const r = S.correlacaoPearson(x, y);
        const reg = S.regressaoLinearSimples(x, y);
        C.scatterRegression("reg-chart", points, reg);
        setResult("reg-result", `<h3>Resultados</h3><p>Correlação de Pearson: <strong>${fmt(r)}</strong>. Reta: <strong>Y = ${fmt(reg.intercepto)} + ${fmt(reg.coeficienteAngular)}X</strong>. R²: <strong>${fmt(reg.r2)}</strong>.</p><p>Alerta: correlação não implica causalidade. Use contexto de negócio, desenho da coleta e possíveis variáveis omitidas antes de decidir investimento.</p>${actionButtons("reg-result")}`, "success-box");
      } catch (err) { error("reg-result", err.message); }
    });
  }

  function probabilidade(container) {
    renderShell(container, "Probabilidade com eventos A e B", "Calcule complemento, união, interseção, probabilidade condicional e independência.", `
      <div class="simulator__grid">
        <div class="field"><label>P(A)</label><input id="pa" type="number" step="0.01" value="0.30"></div>
        <div class="field"><label>P(B)</label><input id="pb" type="number" step="0.01" value="0.20"></div>
        <div class="field"><label>P(A ∩ B)</label><input id="pab" type="number" step="0.01" value="0.08"></div>
      </div>
      <div class="button-row"><button class="button button--primary" id="calc-prob" type="button">Calcular</button></div>`, "prob-result");
    document.getElementById("calc-prob").addEventListener("click", () => {
      const pa = Number(document.getElementById("pa").value);
      const pb = Number(document.getElementById("pb").value);
      const pab = Number(document.getElementById("pab").value);
      if ([pa, pb, pab].some((v) => !Number.isFinite(v) || v < 0 || v > 1) || pab > Math.min(pa, pb)) return error("prob-result", "use probabilidades entre 0 e 1 e interseção menor que A e B.");
      const union = pa + pb - pab;
      const independent = Math.abs(pab - pa * pb) < 0.0001;
      setResult("prob-result", `${table(["Cálculo", "Resultado"], [["Complemento de A", pct(1 - pa)], ["União A ∪ B", pct(union)], ["P(A | B)", pb > 0 ? pct(pab / pb) : "n/d"], ["P(B | A)", pa > 0 ? pct(pab / pa) : "n/d"], ["Independência", independent ? "Sim" : "Não"]])}<p>Exemplo: A pode ser inadimplência e B atraso na entrega. A união mostra a chance de ocorrer pelo menos um risco.</p>${actionButtons("prob-result")}`, "success-box");
    });
  }

  function discretas(container) {
    renderShell(container, "Bernoulli, Binomial e Poisson", "Modele conversões, defeitos, reclamações ou chamadas de atendimento em processos discretos.", `
      <div class="form-grid">
        <div class="field"><label>Bernoulli: probabilidade de sucesso p</label><input id="bern-p" type="number" step="0.01" value="0.35"></div>
        <div class="field"><label>Binomial: n, p, x</label><input id="bin-values" value="20, 0.25, 5"></div>
        <div class="field"><label>Poisson: lambda, x</label><input id="poi-values" value="3.5, 4"></div>
      </div>
      <div class="button-row"><button class="button button--primary" id="calc-disc" type="button">Calcular distribuições</button></div>`, "disc-result");
    document.getElementById("calc-disc").addEventListener("click", () => {
      try {
        const p = Number(document.getElementById("bern-p").value);
        if (p < 0 || p > 1) throw new Error("p deve estar entre 0 e 1.");
        const [n, bp, x] = parseNumbers(document.getElementById("bin-values").value);
        const [lambda, px] = parseNumbers(document.getElementById("poi-values").value);
        const rows = [
          ["Bernoulli P(sucesso)", pct(p)], ["Bernoulli P(fracasso)", pct(1 - p)],
          ["Binomial P(X = x)", pct(S.binomialPmf(Math.trunc(n), bp, Math.trunc(x)), 4)],
          ["Binomial P(X ≤ x)", pct(S.binomialCdf(Math.trunc(n), bp, Math.trunc(x)), 4)],
          ["Binomial P(X ≥ x)", pct(1 - S.binomialCdf(Math.trunc(n), bp, Math.trunc(x) - 1), 4)],
          ["Poisson P(X = x)", pct(S.poissonPmf(lambda, Math.trunc(px)), 4)],
          ["Poisson P(X ≤ x)", pct(S.poissonCdf(lambda, Math.trunc(px)), 4)],
          ["Poisson P(X ≥ x)", pct(1 - S.poissonCdf(lambda, Math.trunc(px) - 1), 4)]
        ];
        setResult("disc-result", `${table(["Distribuição", "Resultado"], rows)}<p>Use Binomial para número fixo de tentativas com mesma chance de sucesso. Use Poisson para contagens em intervalos, como reclamações por dia.</p>${actionButtons("disc-result")}`, "success-box");
      } catch (err) { error("disc-result", err.message); }
    });
  }

  function continuas(container) {
    renderShell(container, "Uniforme, Exponencial e Normal", "Calcule probabilidades aproximadas para variáveis contínuas de tempo, valor e desempenho.", `
      <div class="form-grid">
        <div class="field"><label>Uniforme: mínimo, máximo, a, b</label><input id="uni-values" value="10, 30, 15, 22"></div>
        <div class="field"><label>Exponencial: lambda, tempo t</label><input id="exp-values" value="0.20, 8"></div>
        <div class="field"><label>Normal: média, desvio, valor</label><input id="norm-values" value="100, 15, 120"></div>
        <div class="field"><label>Normal: limite inferior e superior</label><input id="norm-interval" value="90, 115"></div>
      </div>
      <div class="button-row"><button class="button button--primary" id="calc-cont" type="button">Calcular probabilidades</button></div>`, "cont-result");
    document.getElementById("calc-cont").addEventListener("click", () => {
      try {
        const [min, max, a, b] = parseNumbers(document.getElementById("uni-values").value);
        const [lambda, t] = parseNumbers(document.getElementById("exp-values").value);
        const [mean, sd, value] = parseNumbers(document.getElementById("norm-values").value);
        const [li, ls] = parseNumbers(document.getElementById("norm-interval").value);
        if (max <= min || lambda <= 0 || sd <= 0) throw new Error("revise mínimo/máximo, lambda e desvio padrão.");
        const uniformProb = Math.max(0, Math.min(max, b) - Math.max(min, a)) / (max - min);
        const expLe = 1 - Math.exp(-lambda * t);
        const z = S.zScore(value, mean, sd);
        const normalLe = S.normalCdf(z);
        const intervalProb = S.normalCdf(S.zScore(ls, mean, sd)) - S.normalCdf(S.zScore(li, mean, sd));
        const rows = [["Uniforme P(a ≤ X ≤ b)", pct(uniformProb)], ["Exponencial P(T ≤ t)", pct(expLe)], ["Exponencial P(T > t)", pct(Math.exp(-lambda * t))], ["Normal escore Z", fmt(z)], ["Normal P(X ≤ valor)", pct(normalLe)], ["Normal P(li ≤ X ≤ ls)", pct(intervalProb)]];
        setResult("cont-result", `${table(["Modelo", "Resultado"], rows)}<p>Tempo até ocorrência costuma ser modelado por exponencial; indicadores agregados com muitos fatores independentes frequentemente se aproximam da normal.</p>${actionButtons("cont-result")}`, "success-box");
      } catch (err) { error("cont-result", err.message); }
    });
  }

  function amostragem(container) {
    renderShell(container, "Simulador de amostragem", "Informe uma população fictícia e veja uma seleção aleatória simples, sistemática ou estratificada.", `
      <div class="simulator__grid">
        <div class="field"><label>População</label><textarea id="sample-pop">Sul: Cliente 01
Sul: Cliente 02
Sudeste: Cliente 03
Sudeste: Cliente 04
Nordeste: Cliente 05
Nordeste: Cliente 06
Centro-Oeste: Cliente 07
Norte: Cliente 08</textarea><small>Para estratos, use Estrato: unidade.</small></div>
        <div class="field"><label>Tamanho da amostra</label><input id="sample-n" type="number" value="4"><label>Tipo</label><select id="sample-type"><option value="aleatoria">Aleatória simples</option><option value="sistematica">Sistemática</option><option value="estratificada">Estratificada</option></select></div>
      </div>
      <div class="button-row"><button class="button button--primary" id="draw-sample" type="button">Selecionar amostra</button></div>`, "sample-result");
    document.getElementById("draw-sample").addEventListener("click", () => {
      const population = parseTokens(document.getElementById("sample-pop").value);
      const n = Math.trunc(Number(document.getElementById("sample-n").value));
      const type = document.getElementById("sample-type").value;
      if (n <= 0 || n > population.length) return error("sample-result", "o tamanho deve ser positivo e menor ou igual à população.");
      let sample = [];
      if (type === "sistematica") {
        const step = Math.max(1, Math.floor(population.length / n));
        sample = population.filter((_, i) => i % step === 0).slice(0, n);
      } else if (type === "estratificada") {
        const groups = {};
        population.forEach((item) => {
          const [group] = item.includes(":") ? item.split(":") : ["Geral"];
          groups[group.trim()] = groups[group.trim()] || [];
          groups[group.trim()].push(item);
        });
        Object.values(groups).forEach((items) => sample.push(items[Math.floor(Math.random() * items.length)]));
        while (sample.length < n) sample.push(population[Math.floor(Math.random() * population.length)]);
        sample = [...new Set(sample)].slice(0, n);
      } else {
        sample = [...population].sort(() => Math.random() - 0.5).slice(0, n);
      }
      setResult("sample-result", `<h3>Amostra selecionada</h3><ol>${sample.map((item) => `<li>${item}</li>`).join("")}</ol><p>População é o conjunto completo; amostra é a parte observada. A forma de seleção influencia o viés da decisão.</p>${actionButtons("sample-result")}`, "success-box");
    });
  }

  function intervalos(container) {
    renderShell(container, "Intervalos de confiança", "Calcule intervalos para média populacional e proporção populacional.", `
      <div class="form-grid">
        <div class="field"><label>Média: média amostral, desvio, n, confiança %</label><input id="ic-media" value="184.2, 32, 80, 95"></div>
        <div class="field"><label>Proporção: sucessos, n, confiança %</label><input id="ic-prop" value="42, 120, 95"></div>
      </div>
      <div class="button-row"><button class="button button--primary" id="calc-ic" type="button">Calcular intervalos</button></div>`, "ic-result");
    document.getElementById("calc-ic").addEventListener("click", () => {
      try {
        const [mean, sd, n, conf] = parseNumbers(document.getElementById("ic-media").value);
        const [successes, np, confp] = parseNumbers(document.getElementById("ic-prop").value);
        const im = S.intervaloMedia(mean, sd, n, conf);
        const ip = S.intervaloProporcao(successes, np, confp);
        const rows = [["Média - margem de erro", fmt(im.margemErro)], ["Média - limite inferior", fmt(im.limiteInferior)], ["Média - limite superior", fmt(im.limiteSuperior)], ["Proporção amostral", pct(ip.proporcao)], ["Proporção - margem de erro", pct(ip.margemErro)], ["Proporção - intervalo", `${pct(ip.limiteInferior)} a ${pct(ip.limiteSuperior)}`]];
        setResult("ic-result", `${table(["Estimativa", "Resultado"], rows)}<p>Interpretação: com o nível de confiança informado, o método tende a produzir intervalos que contêm o parâmetro populacional em muitas repetições da amostragem.</p>${actionButtons("ic-result")}`, "success-box");
      } catch (err) { error("ic-result", err.message); }
    });
  }

  function testes(container) {
    renderShell(container, "Testes de hipóteses", "Teste média ou proporção com aproximação normal e decisão por valor-p.", `
      <div class="form-grid">
        <div class="field"><label>Média: média amostral, H0, desvio, n, alpha</label><input id="test-media" value="184.2, 175, 32, 80, 0.05"></div>
        <div class="field"><label>Proporção: sucessos, n, p0, alpha</label><input id="test-prop" value="42, 120, 0.30, 0.05"></div>
        <div class="field"><label>Tipo de teste</label><select id="test-type"><option value="bilateral">Bilateral</option><option value="esquerda">Unilateral à esquerda</option><option value="direita">Unilateral à direita</option></select></div>
      </div>
      <div class="button-row"><button class="button button--primary" id="calc-tests" type="button">Testar hipóteses</button></div>`, "test-result");
    document.getElementById("calc-tests").addEventListener("click", () => {
      try {
        const tipo = document.getElementById("test-type").value;
        const [mediaAmostral, mediaHipotese, desvioPadrao, n, alpha] = parseNumbers(document.getElementById("test-media").value);
        const [sucessos, np, proporcaoHipotese, alphap] = parseNumbers(document.getElementById("test-prop").value);
        const tm = S.testeMedia({ mediaAmostral, mediaHipotese, desvioPadrao, n, alpha, tipo });
        const tp = S.testeProporcao({ sucessos, n: np, proporcaoHipotese, alpha: alphap, tipo });
        const rows = [["Média - estatística z", fmt(tm.estatistica)], ["Média - valor-p", fmt(tm.pValor, 5)], ["Média - decisão", tm.rejeitar ? "Rejeitar H0" : "Não rejeitar H0"], ["Proporção - estatística z", fmt(tp.estatistica)], ["Proporção - valor-p", fmt(tp.pValor, 5)], ["Proporção - decisão", tp.rejeitar ? "Rejeitar H0" : "Não rejeitar H0"]];
        setResult("test-result", `${table(["Teste", "Resultado"], rows)}<p>Linguagem gerencial: rejeitar H0 indica evidência estatística contra a meta ou referência testada; não rejeitar H0 não prova que a referência é verdadeira.</p>${actionButtons("test-result")}`, "success-box");
      } catch (err) { error("test-result", err.message); }
    });
  }

  function tamanhoAmostra(container) {
    renderShell(container, "Tamanho mínimo da amostra", "Calcule amostras para estimar média ou proporção, com opção de correção para população finita.", `
      <div class="form-grid">
        <div class="field"><label>Média: confiança %, margem, desvio, população opcional</label><input id="n-media" value="95, 5, 25, 1000"></div>
        <div class="field"><label>Proporção: confiança %, margem, p estimado, população opcional</label><input id="n-prop" value="95, 0.05, 0.50, 1000"></div>
      </div>
      <div class="button-row"><button class="button button--primary" id="calc-n" type="button">Calcular amostra</button></div>`, "n-result");
    document.getElementById("calc-n").addEventListener("click", () => {
      try {
        const [conf, margin, sd, pop] = parseNumbers(document.getElementById("n-media").value);
        const [confp, marginp, prop, popp] = parseNumbers(document.getElementById("n-prop").value);
        const nm = S.tamanhoAmostraMedia(conf, margin, sd, pop);
        const np = S.tamanhoAmostraProporcao(confp, marginp, prop, popp);
        const rows = [["Média - n mínimo", nm.n], ["Média - sem correção finita", nm.nSemCorrecao], ["Proporção - n mínimo", np.n], ["Proporção - sem correção finita", np.nSemCorrecao]];
        setResult("n-result", `${table(["Estimativa", "Resultado"], rows)}<p>Quanto maior a confiança e menor a margem de erro desejada, maior será a amostra. A correção finita reduz n quando a população total é conhecida e limitada.</p>${actionButtons("n-result")}`, "success-box");
      } catch (err) { error("n-result", err.message); }
    });
  }

  const registry = {
    variaveis,
    frequencias,
    graficos,
    descritiva,
    "correlacao-regressao": regressao,
    probabilidade,
    "distribuicoes-discretas": discretas,
    "distribuicoes-continuas": continuas,
    amostragem,
    intervalos,
    "testes-hipoteses": testes,
    "tamanho-amostra": tamanhoAmostra
  };

  global.Simuladores = {
    render(key, container) {
      if (!registry[key]) {
        container.innerHTML = `<section class="simulator"><h2>Simulador</h2><p>Simulador não encontrado para este tópico.</p></section>`;
        return;
      }
      registry[key](container);
    }
  };
})(window);
