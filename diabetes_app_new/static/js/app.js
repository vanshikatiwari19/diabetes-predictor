/**
 * app.js  ─  DiabetaPredict v2
 */

const SAMPLE_DATA = {
  age:  0.0381, sex:  0.0507,
  bmi:  0.0617, bp:   0.0219,
  s1:  -0.0442, s2:  -0.0348,
  s3:  -0.0434, s4:  -0.0026,
  s5:   0.0199, s6:  -0.0176,
};

document.addEventListener("DOMContentLoaded", () => {

  /* ── Fill sample ─────────────────────────────────────────── */
  const fillBtn = document.getElementById("fillSample");
  if (fillBtn) {
    fillBtn.addEventListener("click", () => {
      Object.entries(SAMPLE_DATA).forEach(([name, val], i) => {
        const inp = document.getElementById(name);
        if (!inp) return;
        setTimeout(() => {
          inp.value = val;
          inp.style.transition = "border-color 0.3s, box-shadow 0.3s";
          inp.style.borderColor = "var(--accent-line)";
          inp.style.boxShadow   = "0 0 0 3px var(--accent-dim)";
          setTimeout(() => {
            inp.style.borderColor = "";
            inp.style.boxShadow   = "";
          }, 600);
        }, i * 40);
      });
    });
  }

  /* ── Animate meter on load ───────────────────────────────── */
  const fill = document.querySelector(".risk-meter-fill");
  if (fill) {
    const pct = fill.dataset.pct;
    fill.style.width = "0%";
    requestAnimationFrame(() => {
      setTimeout(() => { fill.style.width = pct + "%"; }, 100);
    });
  }

  /* ── Clear history ───────────────────────────────────────── */
  const clearBtn = document.getElementById("clearHistory");
  if (clearBtn) {
    clearBtn.addEventListener("click", async () => {
      if (!confirm("Clear all prediction history?")) return;
      try {
        const r = await fetch("/clear-history", { method: "POST" });
        if (r.ok) {
          const card = clearBtn.closest(".history-card");
          if (card) {
            card.style.transition = "opacity 0.35s";
            card.style.opacity = "0";
            setTimeout(() => card.remove(), 350);
          }
        }
      } catch (e) { console.error(e); }
    });
  }

  /* ── Form validation ─────────────────────────────────────── */
  const form = document.getElementById("predictionForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      let valid = true;
      form.querySelectorAll("input[required]").forEach(inp => {
        if (!inp.value.trim()) {
          inp.style.borderColor = "var(--high)";
          inp.style.boxShadow   = "0 0 0 3px var(--high-dim)";
          valid = false;
        }
      });
      if (!valid) { e.preventDefault(); }
    });
    form.querySelectorAll("input").forEach(inp => {
      inp.addEventListener("input", () => {
        inp.style.borderColor = "";
        inp.style.boxShadow   = "";
      });
    });
  }

});
