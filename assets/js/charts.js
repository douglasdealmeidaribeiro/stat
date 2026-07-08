(function (global) {
  "use strict";

  const instances = new Map();

  function chartColors(count) {
    const palette = ["#0f766e", "#1d4ed8", "#b45309", "#7c3aed", "#15803d", "#be123c", "#0891b2", "#ca8a04"];
    return Array.from({ length: count }, (_, i) => palette[i % palette.length]);
  }

  function renderChart(canvasId, config) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !global.Chart) return;
    if (instances.has(canvasId)) instances.get(canvasId).destroy();
    instances.set(canvasId, new global.Chart(canvas, config));
  }

  function bar(canvasId, labels, values, label = "Valores", horizontal = false) {
    renderChart(canvasId, {
      type: "bar",
      data: {
        labels,
        datasets: [{ label, data: values, backgroundColor: chartColors(values.length), borderWidth: 0 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: horizontal ? "y" : "x",
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  function line(canvasId, labels, values, label = "Valores") {
    renderChart(canvasId, {
      type: "line",
      data: { labels, datasets: [{ label, data: values, borderColor: "#0f766e", backgroundColor: "rgba(15,118,110,.12)", tension: 0.32, fill: true }] },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  function pie(canvasId, labels, values) {
    renderChart(canvasId, {
      type: "pie",
      data: { labels, datasets: [{ data: values, backgroundColor: chartColors(values.length) }] },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  function scatterRegression(canvasId, points, regression) {
    const xs = points.map((point) => point.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const linePoints = [
      { x: minX, y: regression.intercepto + regression.coeficienteAngular * minX },
      { x: maxX, y: regression.intercepto + regression.coeficienteAngular * maxX }
    ];
    renderChart(canvasId, {
      type: "scatter",
      data: {
        datasets: [
          { label: "Observações", data: points, backgroundColor: "#1d4ed8" },
          { label: "Tendência", data: linePoints, type: "line", borderColor: "#b45309", backgroundColor: "#b45309", pointRadius: 0, tension: 0 }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { x: { type: "linear", position: "bottom" } } }
    });
  }

  global.PortalCharts = { renderChart, bar, line, pie, scatterRegression };
})(window);
