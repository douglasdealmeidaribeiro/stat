(function (global) {
  "use strict";

  const clean = (values) => values.map(Number).filter(Number.isFinite);
  const round = (value, digits = 4) => Number.isFinite(value) ? Number(value.toFixed(digits)) : NaN;
  const sum = (values) => values.reduce((acc, value) => acc + value, 0);

  function assertNumbers(values, min = 1) {
    const data = clean(values);
    if (data.length < min) throw new Error(`Informe pelo menos ${min} valor(es) numérico(s).`);
    return data;
  }

  function media(values) {
    const data = assertNumbers(values);
    return sum(data) / data.length;
  }

  function mediana(values) {
    const data = assertNumbers(values).sort((a, b) => a - b);
    const middle = Math.floor(data.length / 2);
    return data.length % 2 ? data[middle] : (data[middle - 1] + data[middle]) / 2;
  }

  function moda(values) {
    const data = assertNumbers(values);
    const counts = new Map();
    data.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
    const max = Math.max(...counts.values());
    if (max === 1) return [];
    return [...counts.entries()].filter(([, count]) => count === max).map(([value]) => value);
  }

  function varianciaAmostral(values) {
    const data = assertNumbers(values, 2);
    const avg = media(data);
    return sum(data.map((value) => (value - avg) ** 2)) / (data.length - 1);
  }

  function desvioPadraoAmostral(values) {
    return Math.sqrt(varianciaAmostral(values));
  }

  function coeficienteVariacao(values) {
    const avg = media(values);
    if (avg === 0) return NaN;
    return Math.abs(desvioPadraoAmostral(values) / avg) * 100;
  }

  function percentile(sorted, p) {
    if (!sorted.length) return NaN;
    const index = (sorted.length - 1) * p;
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    if (lower === upper) return sorted[lower];
    return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
  }

  function quartis(values) {
    const data = assertNumbers(values).sort((a, b) => a - b);
    return {
      q1: percentile(data, 0.25),
      q2: percentile(data, 0.5),
      q3: percentile(data, 0.75),
      iqr: percentile(data, 0.75) - percentile(data, 0.25)
    };
  }

  function assimetria(values) {
    const data = assertNumbers(values, 3);
    const avg = media(data);
    const sd = Math.sqrt(sum(data.map((value) => (value - avg) ** 2)) / data.length);
    if (sd === 0) return 0;
    return sum(data.map((value) => ((value - avg) / sd) ** 3)) / data.length;
  }

  function curtose(values) {
    const data = assertNumbers(values, 4);
    const avg = media(data);
    const sd = Math.sqrt(sum(data.map((value) => (value - avg) ** 2)) / data.length);
    if (sd === 0) return 0;
    return sum(data.map((value) => ((value - avg) / sd) ** 4)) / data.length - 3;
  }

  function correlacaoPearson(xValues, yValues) {
    const x = assertNumbers(xValues, 2);
    const y = assertNumbers(yValues, 2);
    if (x.length !== y.length) throw new Error("As listas X e Y precisam ter o mesmo tamanho.");
    const mx = media(x);
    const my = media(y);
    const numerator = sum(x.map((value, i) => (value - mx) * (y[i] - my)));
    const denominator = Math.sqrt(sum(x.map((value) => (value - mx) ** 2)) * sum(y.map((value) => (value - my) ** 2)));
    if (denominator === 0) return NaN;
    return numerator / denominator;
  }

  function regressaoLinearSimples(xValues, yValues) {
    const x = assertNumbers(xValues, 2);
    const y = assertNumbers(yValues, 2);
    if (x.length !== y.length) throw new Error("As listas X e Y precisam ter o mesmo tamanho.");
    const mx = media(x);
    const my = media(y);
    const sxx = sum(x.map((value) => (value - mx) ** 2));
    if (sxx === 0) throw new Error("Os valores de X precisam variar para calcular regressão.");
    const sxy = sum(x.map((value, i) => (value - mx) * (y[i] - my)));
    const b1 = sxy / sxx;
    const b0 = my - b1 * mx;
    const r = correlacaoPearson(x, y);
    return { intercepto: b0, coeficienteAngular: b1, r2: r ** 2, correlacao: r };
  }

  function fatorial(n) {
    if (!Number.isInteger(n) || n < 0) throw new Error("O fatorial exige inteiro não negativo.");
    let result = 1;
    for (let i = 2; i <= n; i += 1) result *= i;
    return result;
  }

  function combinacao(n, k) {
    if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) throw new Error("Combinação exige 0 <= k <= n.");
    k = Math.min(k, n - k);
    let result = 1;
    for (let i = 1; i <= k; i += 1) result = result * (n - k + i) / i;
    return result;
  }

  function binomialPmf(n, p, x) {
    if (!Number.isInteger(n) || !Number.isInteger(x) || n < 0 || x < 0 || x > n || p < 0 || p > 1) throw new Error("Parâmetros binomiais inválidos.");
    return combinacao(n, x) * (p ** x) * ((1 - p) ** (n - x));
  }

  function binomialCdf(n, p, x) {
    const limit = Math.floor(x);
    if (limit < 0) return 0;
    if (limit >= n) return 1;
    let total = 0;
    for (let i = 0; i <= limit; i += 1) total += binomialPmf(n, p, i);
    return total;
  }

  function poissonPmf(lambda, x) {
    if (lambda <= 0 || !Number.isInteger(x) || x < 0) throw new Error("Poisson exige lambda positivo e x inteiro não negativo.");
    return Math.exp(-lambda) * (lambda ** x) / fatorial(x);
  }

  function poissonCdf(lambda, x) {
    const limit = Math.floor(x);
    if (limit < 0) return 0;
    let total = 0;
    for (let i = 0; i <= limit; i += 1) total += poissonPmf(lambda, i);
    return total;
  }

  // Aproximação de Abramowitz e Stegun para a função erro, suficiente para simuladores didáticos.
  function erf(x) {
    const sign = x >= 0 ? 1 : -1;
    x = Math.abs(x);
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;
    const t = 1 / (1 + p * x);
    const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
    return sign * y;
  }

  function normalCdf(z) {
    return 0.5 * (1 + erf(z / Math.SQRT2));
  }

  function zScore(value, mean, sd) {
    if (sd <= 0) throw new Error("O desvio padrão precisa ser positivo.");
    return (value - mean) / sd;
  }

  // Inversa aproximada da normal padrão: algoritmo de Peter J. Acklam.
  function normalInv(p) {
    if (p <= 0 || p >= 1) throw new Error("Probabilidade precisa estar entre 0 e 1.");
    const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924];
    const b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857];
    const c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878];
    const d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
    const plow = 0.02425;
    const phigh = 1 - plow;
    let q;
    if (p < plow) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    if (p > phigh) {
      q = Math.sqrt(-2 * Math.log(1 - p));
      return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    q = p - 0.5;
    const r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }

  function zCritico(confidence) {
    const c = confidence > 1 ? confidence / 100 : confidence;
    if (c <= 0 || c >= 1) throw new Error("Nível de confiança inválido.");
    return normalInv(0.5 + c / 2);
  }

  function intervaloMedia(mean, sd, n, confidence) {
    if (sd <= 0 || n <= 1) throw new Error("Informe desvio padrão positivo e n maior que 1.");
    const z = zCritico(confidence);
    const margemErro = z * sd / Math.sqrt(n);
    return { margemErro, limiteInferior: mean - margemErro, limiteSuperior: mean + margemErro, z };
  }

  function intervaloProporcao(successes, n, confidence) {
    if (successes < 0 || n <= 0 || successes > n) throw new Error("Sucessos e tamanho da amostra inválidos.");
    const p = successes / n;
    const z = zCritico(confidence);
    const margemErro = z * Math.sqrt((p * (1 - p)) / n);
    return { proporcao: p, margemErro, limiteInferior: Math.max(0, p - margemErro), limiteSuperior: Math.min(1, p + margemErro), z };
  }

  function testeMedia({ mediaAmostral, mediaHipotese, desvioPadrao, n, alpha = 0.05, tipo = "bilateral" }) {
    if (desvioPadrao <= 0 || n <= 1) throw new Error("Informe desvio padrão positivo e n maior que 1.");
    const z = (mediaAmostral - mediaHipotese) / (desvioPadrao / Math.sqrt(n));
    const left = normalCdf(z);
    const right = 1 - left;
    const pValor = tipo === "esquerda" ? left : tipo === "direita" ? right : 2 * Math.min(left, right);
    return { estatistica: z, pValor: Math.min(1, pValor), rejeitar: Math.min(1, pValor) < alpha };
  }

  function testeProporcao({ sucessos, n, proporcaoHipotese, alpha = 0.05, tipo = "bilateral" }) {
    if (sucessos < 0 || n <= 0 || sucessos > n || proporcaoHipotese <= 0 || proporcaoHipotese >= 1) throw new Error("Parâmetros de proporção inválidos.");
    const phat = sucessos / n;
    const se = Math.sqrt((proporcaoHipotese * (1 - proporcaoHipotese)) / n);
    const z = (phat - proporcaoHipotese) / se;
    const left = normalCdf(z);
    const right = 1 - left;
    const pValor = tipo === "esquerda" ? left : tipo === "direita" ? right : 2 * Math.min(left, right);
    return { proporcaoAmostral: phat, estatistica: z, pValor: Math.min(1, pValor), rejeitar: Math.min(1, pValor) < alpha };
  }

  function tamanhoAmostraMedia(confidence, margemErro, desvioPadrao, populacao) {
    if (margemErro <= 0 || desvioPadrao <= 0) throw new Error("Margem de erro e desvio padrão precisam ser positivos.");
    const z = zCritico(confidence);
    const n0 = (z * desvioPadrao / margemErro) ** 2;
    const n = populacao > 0 ? n0 / (1 + ((n0 - 1) / populacao)) : n0;
    return { n: Math.ceil(n), nSemCorrecao: Math.ceil(n0), z };
  }

  function tamanhoAmostraProporcao(confidence, margemErro, proporcao = 0.5, populacao) {
    if (margemErro <= 0 || proporcao <= 0 || proporcao >= 1) throw new Error("Margem de erro e proporção precisam ser válidas.");
    const z = zCritico(confidence);
    const n0 = (z ** 2 * proporcao * (1 - proporcao)) / (margemErro ** 2);
    const n = populacao > 0 ? n0 / (1 + ((n0 - 1) / populacao)) : n0;
    return { n: Math.ceil(n), nSemCorrecao: Math.ceil(n0), z };
  }

  global.Stats = {
    round,
    media,
    mediana,
    moda,
    varianciaAmostral,
    desvioPadraoAmostral,
    coeficienteVariacao,
    quartis,
    assimetria,
    curtose,
    correlacaoPearson,
    regressaoLinearSimples,
    fatorial,
    combinacao,
    binomialPmf,
    binomialCdf,
    poissonPmf,
    poissonCdf,
    normalCdf,
    normalInv,
    zScore,
    zCritico,
    intervaloMedia,
    intervaloProporcao,
    testeMedia,
    testeProporcao,
    tamanhoAmostraMedia,
    tamanhoAmostraProporcao
  };
})(window);
