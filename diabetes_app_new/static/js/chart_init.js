/**
 * chart_init.js  ─  DiabetaPredict v3
 * Attractive Feature Importance chart with gradient fill + glow
 * + Risk Intensity Heatmap with risk-colored bars
 */

(function () {

  // ── Shared chart defaults ──────────────────────────────────────
  Chart.defaults.font.family = "'Space Grotesk', sans-serif";
  Chart.defaults.color = '#8b95ad';

  // ── Feature Importance Bar Chart ──────────────────────────────
  const featureCanvas = document.getElementById("featureChart");
  if (!featureCanvas) return;

  const paired = FI_LABELS.map((label, i) => ({ label, value: FI_VALUES[i] }));
  paired.sort((a, b) => b.value - a.value);
  const labels = paired.map(p => p.label);
  const values = paired.map(p => p.value);
  const maxVal = Math.max(...values);

  // Build per-bar gradient (teal → dim teal based on rank)
  function makeGradient(ctx, chartArea, alpha1, alpha2) {
    const grad = ctx.createLinearGradient(chartArea.left, 0, chartArea.right, 0);
    grad.addColorStop(0, `rgba(45,226,192,${alpha2})`);
    grad.addColorStop(1, `rgba(45,226,192,${alpha1})`);
    return grad;
  }

  const fiChart = new Chart(featureCanvas, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Importance (%)",
        data: values,
        backgroundColor: function(ctx) {
          const chart = ctx.chart;
          const { ctx: c, chartArea } = chart;
          if (!chartArea) return 'rgba(45,226,192,0.5)';
          const v = values[ctx.dataIndex];
          const ratio = v / maxVal;
          const a1 = 0.25 + 0.55 * ratio;
          const a2 = 0.05 + 0.15 * ratio;
          return makeGradient(c, chartArea, a1, a2);
        },
        borderColor: values.map(v => {
          const alpha = 0.5 + 0.5 * (v / maxVal);
          return `rgba(45,226,192,${alpha.toFixed(2)})`;
        }),
        borderWidth: 1.5,
        borderRadius: 5,
        borderSkipped: false,
      }],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1000,
        easing: "easeOutQuart",
        delay: (ctx) => ctx.dataIndex * 60,
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#0d1117",
          titleColor: "#e8edf5",
          bodyColor: "#2de2c0",
          borderColor: "rgba(45,226,192,0.3)",
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: ctx => `  ${ctx.parsed.x.toFixed(2)}%  importance`,
          },
        },
        // Value labels on bars
        datalabels: false,
      },
      layout: { padding: { right: 50 } },
      scales: {
        x: {
          grid: { color: "rgba(255,255,255,0.04)", drawTicks: false },
          border: { dash: [4, 4], color: "transparent" },
          ticks: {
            color: "#4a5370",
            font: { size: 11 },
            callback: v => v + "%",
          },
        },
        y: {
          grid: { display: false },
          border: { color: "rgba(255,255,255,0.06)" },
          ticks: {
            color: "#9aa3b8",
            font: { size: 12, weight: '500' },
            padding: 8,
          },
        },
      },
    },
    plugins: [{
      // Custom: draw value labels at end of each bar
      id: 'valueLabels',
      afterDatasetsDraw(chart) {
        const { ctx, data } = chart;
        const meta = chart.getDatasetMeta(0);
        meta.data.forEach((bar, i) => {
          const val = data.datasets[0].data[i];
          if (val < 0.5) return;
          ctx.save();
          ctx.fillStyle = 'rgba(45,226,192,0.75)';
          ctx.font = '500 11px Space Grotesk, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(val.toFixed(1) + '%', bar.x + 6, bar.y);
          ctx.restore();
        });
      }
    }],
  });

  // ── Risk Intensity Heatmap ─────────────────────────────────────
  const heatmapCanvas = document.getElementById("heatmapChart");
  if (!heatmapCanvas || typeof PREDICTION === "undefined" || !PREDICTION) return;

  const scoreRatio = Math.min(PREDICTION.score / 351, 1);
  const heatValues = values.map(v => parseFloat((v * scoreRatio * 10).toFixed(2)));
  const maxHeat = Math.max(...heatValues);

  const riskPalette = {
    low:      { r: 34,  g: 197, b: 94  },
    moderate: { r: 245, g: 158, b: 11  },
    high:     { r: 239, g: 68,  b: 68  },
  };
  const pal = riskPalette[PREDICTION.riskCls] || riskPalette.moderate;

  function makeHeatGradient(ctx, chartArea, alpha) {
    const grad = ctx.createLinearGradient(chartArea.left, 0, chartArea.right, 0);
    grad.addColorStop(0, `rgba(${pal.r},${pal.g},${pal.b},${(alpha * 0.15).toFixed(2)})`);
    grad.addColorStop(1, `rgba(${pal.r},${pal.g},${pal.b},${alpha.toFixed(2)})`);
    return grad;
  }

  new Chart(heatmapCanvas, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Risk Intensity",
        data: heatValues,
        backgroundColor: function(ctx) {
          const chart = ctx.chart;
          const { ctx: c, chartArea } = chart;
          if (!chartArea) return `rgba(${pal.r},${pal.g},${pal.b},0.4)`;
          const v = heatValues[ctx.dataIndex];
          const alpha = 0.3 + 0.65 * (v / maxHeat);
          return makeHeatGradient(c, chartArea, alpha);
        },
        borderColor: heatValues.map(v => {
          const alpha = 0.4 + 0.6 * (v / maxHeat);
          return `rgba(${pal.r},${pal.g},${pal.b},${alpha.toFixed(2)})`;
        }),
        borderWidth: 1.5,
        borderRadius: 5,
        borderSkipped: false,
      }],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 900,
        easing: "easeOutCubic",
        delay: (ctx) => 200 + ctx.dataIndex * 50,
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#0d1117",
          titleColor: "#e8edf5",
          bodyColor: `rgb(${pal.r},${pal.g},${pal.b})`,
          borderColor: `rgba(${pal.r},${pal.g},${pal.b},0.3)`,
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: ctx => `  Intensity: ${ctx.parsed.x.toFixed(2)}`,
          },
        },
      },
      layout: { padding: { right: 50 } },
      scales: {
        x: {
          grid: { color: "rgba(255,255,255,0.04)", drawTicks: false },
          border: { dash: [4, 4], color: "transparent" },
          ticks: {
            color: "#4a5370",
            font: { size: 11 },
          },
        },
        y: {
          grid: { display: false },
          border: { color: "rgba(255,255,255,0.06)" },
          ticks: {
            color: "#9aa3b8",
            font: { size: 12, weight: '500' },
            padding: 8,
          },
        },
      },
    },
    plugins: [{
      id: 'heatValueLabels',
      afterDatasetsDraw(chart) {
        const { ctx, data } = chart;
        const meta = chart.getDatasetMeta(0);
        meta.data.forEach((bar, i) => {
          const val = data.datasets[0].data[i];
          if (val < 0.05) return;
          ctx.save();
          ctx.fillStyle = `rgba(${pal.r},${pal.g},${pal.b},0.8)`;
          ctx.font = '500 11px Space Grotesk, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(val.toFixed(2), bar.x + 6, bar.y);
          ctx.restore();
        });
      }
    }],
  });

})();
