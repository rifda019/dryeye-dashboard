// Semua angka berasal dari data/analytics_data.json & data/dataset.json (hasil pipeline.py). Tidak ada data dummy.
const $ = (s) => document.querySelector(s),
  C = ["#6366F1", "#38BDF8", "#34D399", "#FBBF24", "#F472B6", "#A78BFA"];
let D,
  DS,
  charts = [];
const f = (v, d = 2) => (v == null ? "–" : (+v).toFixed(d)),
  pc = (v) => f(v * 100, 2) + "%",
  n = (v) => (+v).toLocaleString("id-ID");
const toast = (m) => {
  const t = $("#toast");
  t.textContent = m;
  t.className = "s";
  setTimeout(() => (t.className = ""), 2200);
};
const PAGES = [
  ["overview", "Overview Dashboard", "📊", "#6366F1"],
  ["explorer", "Dataset", "🗂", "#38BDF8"],
  ["profiling", "Data Profiling", "🔎", "#34D399"],
  ["viz", "Visualisasi Data", "📈", "#FBBF24"],
  ["prep", "Pre-processing Data", "🧪", "#F472B6"],
  ["smote", "SMOTE & Balancing", "⚖️", "#A78BFA"],
  ["train", "AdaBoost Training", "🚀", "#6366F1"],
  ["cv", "Cross Validation", "🔁", "#38BDF8"],
  ["eval", "Evaluasi Model", "🎯", "#34D399"],
  ["stump", "Decision Stump", "🌳", "#FBBF24"],
  ["imp", "Fitur Berpengaruh", "⭐", "#F472B6"],
  ["about", "About System", "ℹ️", "#A78BFA"],
];
function chart(id, type, data, opt = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  charts.push(
    new Chart(el, {
      type,
      data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: data.datasets.length > 1 || ["doughnut", "pie"].includes(type) },
        },
        ...opt,
      },
    }),
  );
}
const ds = (l, d, c, x = {}) => ({
  label: l,
  data: d,
  backgroundColor: c,
  borderColor: Array.isArray(c) ? undefined : c,
  borderRadius: 6,
  ...x,
});
const cv = (id, h = 300) => `<div style="height:${h}px"><canvas id="${id}"></canvas></div>`;
const kpi = (l, v, i, c) =>
  `<div class="card kpi" style="--c:${c}"><i>${i}</i><div class="v" data-n="${v}">${typeof v == "number" ? n(v) : v}</div><div class="l">${l}</div></div>`;
function table(cols, rows, { id = "t", size = 10, search = true, csv = "" } = {}) {
  let q = "",
    sk = null,
    asc = 1,
    pg = 0;
  const wrap = document.createElement("div");
  const draw = () => {
    let r = rows.filter((x) => !q || JSON.stringify(x).toLowerCase().includes(q));
    if (sk != null) r = [...r].sort((a, b) => (a[sk] > b[sk] ? 1 : -1) * asc);
    const pages = Math.max(1, Math.ceil(r.length / size));
    pg = Math.min(pg, pages - 1);
    wrap.innerHTML = `<div class="bar">${search ? '<input placeholder="Cari…" value="' + q + '">' : ""}<span style="color:var(--t2);font-size:13px">${n(r.length)} baris × ${cols.length} kolom</span><button class="btn g" data-x>⬇ CSV</button></div><div class="sc"><table><thead><tr>${cols.map((c, i) => `<th data-i="${i}">${c}${sk == i ? (asc > 0 ? " ▲" : " ▼") : ""}</th>`).join("")}</tr></thead><tbody>${
      r
        .slice(pg * size, pg * size + size)
        .map((x) => "<tr>" + x.map((v) => `<td>${v ?? "–"}</td>`).join("") + "</tr>")
        .join("") || "<tr><td colspan=99>Tidak ada data (empty state)</td></tr>"
    }</tbody></table></div><div class="bar" style="margin-top:10px"><button class="btn g" data-p="-1">←</button><span>Hal ${pg + 1}/${pages}</span><button class="btn g" data-p="1">→</button></div>`;
    const i = wrap.querySelector("input");
    if (i) {
      i.oninput = (e) => {
        q = e.target.value.toLowerCase();
        pg = 0;
        draw();
        wrap.querySelector("input").focus();
      };
    }
    wrap.querySelectorAll("th").forEach(
      (h) =>
        (h.onclick = () => {
          const k = +h.dataset.i;
          asc = sk == k ? -asc : 1;
          sk = k;
          draw();
        }),
    );
    wrap.querySelectorAll("[data-p]").forEach(
      (b) =>
        (b.onclick = () => {
          pg = Math.max(0, Math.min(pages - 1, pg + +b.dataset.p));
          draw();
        }),
    );
    wrap.querySelector("[data-x]").onclick = () => {
      const t = [cols, ...r]
        .map((x) => x.map((v) => `"${String(v).replace(/<[^>]*>/g, "")}"`).join(","))
        .join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([t], { type: "text/csv" }));
      a.download = (csv || "export") + ".csv";
      a.click();
      toast("CSV diunduh ✔");
    };
  };
  draw();
  return wrap;
}
const mount = (h, after) => {
  $("#app").innerHTML = h;
  after && after();
};
const slot = (id, el) => document.getElementById(id).appendChild(el);
const head = (t, s) => `<h1>${t}</h1><p class="sub">${s}</p>`;
const tabs = (names, cb) => {
  const b = document.createElement("div");
  b.className = "tabs";
  names.forEach((x, i) => {
    const e = document.createElement("button");
    e.textContent = x;
    e.onclick = () => {
      b.querySelectorAll("button").forEach((z) => z.classList.remove("on"));
      e.classList.add("on");
      cb(i);
    };
    b.appendChild(e);
  });
  b.firstChild.classList.add("on");
  return b;
};
const heat = (v) => {
  const a = Math.min(1, Math.abs(v));
  return v >= 0 ? `rgba(99,102,241,${a})` : `rgba(244,114,182,${a})`;
};

const P = {
  overview() {
    const m = D.meta,
      M = D.metrics;
    mount(
      head(
        "Dry Eye Disease Analysis",
        "Interactive data analysis and machine learning evaluation",
      ) +
        `<div class=grid>${kpi("Total Dataset", m.rows, "🧾", "#6366F1")}${kpi("Total Fitur", m.cols - 1, "🧬", "#38BDF8")}${kpi("Fitur Numerik", m.numerical, "🔢", "#34D399")}${kpi("Fitur Kategorikal", m.categorical, "🏷", "#FBBF24")}${kpi("Missing Values", m.missing, "🕳", "#F472B6")}${kpi("Duplicate Data", m.duplicates, "♊", "#A78BFA")}${kpi("Training Data (per fold)", m.train_per_fold, "📘", "#6366F1")}${kpi("Testing Data (per fold)", m.test_per_fold, "📙", "#A78BFA")}</div>
<div class="grid g2"><div class=card><h3>Distribusi Dry Eye Disease</h3>${cv("c1")}</div><div class=card><h3>Y vs N</h3>${cv("c2")}</div><div class=card><h3>Rata-rata fitur numerik (nilai asli)</h3>${cv("c3", 360)}</div><div class=card><h3>Ringkasan Model (5-Fold OOF)</h3>${cv("c4")}</div></div>`,
      () => {
        chart("c1", "doughnut", {
          labels: ["Y (Dry Eye)", "N"],
          datasets: [ds("", [m.target.Y, m.target.N], [C[0], C[1]])],
        });
        chart("c2", "bar", {
          labels: ["Y", "N"],
          datasets: [ds("Sampel", [m.target.Y, m.target.N], [C[0], C[1]])],
        });
        const k = Object.keys(D.desc);
        chart(
          "c3",
          "bar",
          {
            labels: k,
            datasets: [
              ds(
                "Mean",
                k.map((x) => D.desc[x].mean),
                C[2],
              ),
            ],
          },
          { indexAxis: "y", scales: { x: { type: "logarithmic" } } },
        );
        chart(
          "c4",
          "bar",
          {
            labels: ["Accuracy", "Precision", "Recall", "F1", "Specificity"],
            datasets: [ds("", [M.accuracy, M.precision, M.recall, M.f1, M.specificity], C)],
          },
          { scales: { y: { min: 0, max: 1 } } },
        );
      },
    );
  },
  explorer() {
    mount(
      head(
        "Dataset",
        `Dataset asli (${n(DS.rows.length)} baris, kolom Sistolik/Diastolik ditambahkan dari Blood pressure)`,
      ) + "<div class=card id=s></div>",
      () => {
        const ti = DS.columns.indexOf("Dry Eye Disease");
        slot(
          "s",
          table(
            DS.columns,
            DS.rows.map((r) =>
              r.map((v, i) =>
                i == ti
                  ? `<span class="badge ${v == "Y" ? "no" : "ok"}">${v == "Y" ? "Y · Dry Eye" : "N · No Dry Eye"}</span>`
                  : v,
              ),
            ),
            { size: 15, csv: "dry_eye_dataset" },
          ),
        );
      },
    );
  },
  profiling() {
    const m = D.meta;
    mount(
      head("Data Profiling", "Informasi awal dataset dihitung dari data asli") +
        `<div class=grid>${kpi("Dimensi", m.rows + " × " + m.cols, "📐", "#6366F1")}${kpi("Completeness", f((1 - m.missing / (m.rows * m.cols)) * 100) + "%", "✅", "#34D399")}${kpi("Duplikat", m.duplicates, "♊", "#A78BFA")}</div><div class=grid g2><div class=card id=pt></div></div><div class="grid g2"><div class=card><h3>Tipe fitur</h3>${cv("p1")}</div><div class=card><h3>Unique values per fitur</h3>${cv("p2", 360)}</div></div>`,
      () => {
        slot(
          "pt",
          table(
            ["Feature", "Data Type", "Attribute", "Unique", "Missing", "Missing %", "Status"],
            D.profiling.map((p) => [
              p.feature,
              p.dtype,
              p.attr,
              p.unique,
              p.missing,
              p.missing_pct,
              `<span class="badge ${p.missing ? "wn" : "ok"}">${p.missing ? "Perlu ditangani" : "Lengkap"}</span>`,
            ]),
            { size: 30, csv: "profiling" },
          ),
        );
        const nu = D.profiling.filter((p) => p.attr == "Numerik").length;
        chart("p1", "doughnut", {
          labels: ["Numerik", "kategorikal"],
          datasets: [ds("", [nu, D.profiling.length - nu], [C[0], C[3]])],
        });
        chart(
          "p2",
          "bar",
          {
            labels: D.profiling.map((p) => p.feature),
            datasets: [
              ds(
                "Unique",
                D.profiling.map((p) => p.unique),
                C[1],
              ),
            ],
          },
          { indexAxis: "y" },
        );
      },
    );
  },
  viz() {
    mount(
      head("Visualisasi Data", "Distribusi, korelasi, signifikansi, asosiasi, dan agregasi") +
        "<div id=tb></div><div id=vz></div>",
    );
    const names = [
      "Numerik",
      "Kategorikal",
      "Target",
      "Berdasarkan Target",
      "Korelasi",
      "Signifikansi",
      "Cramér's V",
      "Agregasi",
    ];
    const V = [
      () => {
        const k = Object.keys(D.desc);
        $("#vz").innerHTML =
          `<div class=card><select id=sel>${k.map((x) => `<option>${x}</option>`).join("")}</select><div id=st class=grid style="margin-top:12px"></div>${cv("h1")}</div>`;
        const go = () => {
          const d = D.desc[$("#sel").value];
          $("#st").innerHTML = ["mean", "median", "std", "min", "max", "q1", "q3"]
            .map((x) => `<div><small>${x.toUpperCase()}</small><br><b>${d[x]}</b></div>`)
            .join("");
          charts.filter((c) => c.canvas.id == "h1").forEach((c) => c.destroy());
          chart("h1", "bar", {
            labels: d.hist.map((x) => x.x),
            datasets: [
              ds(
                "Frekuensi",
                d.hist.map((x) => x.n),
                C[0],
              ),
            ],
          });
        };
        $("#sel").onchange = go;
        go();
      },
      () => {
        $("#vz").innerHTML =
          '<div class=grid g2 style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">' +
          Object.keys(D.catx)
            .map(
              (k, i) =>
                `<div class=card><h3>${k}</h3>${cv("k" + i, 200)}${D.catx[k].map((v) => `<small>${v.value}: ${n(v.total)} (${f((v.total / D.meta.rows) * 100, 1)}%)</small> `).join("")}</div>`,
            )
            .join("") +
          "</div>";
        Object.keys(D.catx).forEach((k, i) =>
          chart("k" + i, "doughnut", {
            labels: D.catx[k].map((v) => v.value),
            datasets: [
              ds(
                "",
                D.catx[k].map((v) => v.total),
                C,
              ),
            ],
          }),
        );
      },
      () => {
        const t = D.meta.target;
        $("#vz").innerHTML =
          `<div class="grid g2"><div class=card>${cv("t1")}</div><div class=card>${cv("t2")}<p>Y: <b>${n(t.Y)}</b> (${f((t.Y / D.meta.rows) * 100)}%) · N: <b>${n(t.N)}</b> (${f((t.N / D.meta.rows) * 100)}%) · rasio ${f(t.Y / t.N)}:1</p></div></div>`;
        chart("t1", "doughnut", {
          labels: ["Y", "N"],
          datasets: [ds("", [t.Y, t.N], [C[0], C[1]])],
        });
        chart("t2", "bar", { labels: ["Y", "N"], datasets: [ds("", [t.Y, t.N], [C[0], C[1]])] });
      },
      () => {
        const k = Object.keys(D.catx);
        $("#vz").innerHTML =
          `<div class=card><select id=sel>${k.map((x) => `<option>${x}</option>`).join("")}</select><label><input type=checkbox id=stk> stacked</label>${cv("g1")}<div id=ct></div></div>`;
        const go = () => {
          const d = D.catx[$("#sel").value],
            s = $("#stk").checked;
          charts.filter((c) => c.canvas.id == "g1").forEach((c) => c.destroy());
          chart(
            "g1",
            "bar",
            {
              labels: d.map((v) => v.value),
              datasets: [
                ds(
                  "Dry Eye (Y)",
                  d.map((v) => v.dry),
                  C[0],
                ),
                ds(
                  "No Dry Eye (N)",
                  d.map((v) => v.nodry),
                  C[1],
                ),
              ],
            },
            { scales: { x: { stacked: s }, y: { stacked: s } } },
          );
          $("#ct").innerHTML =
            "<table><tr><th>Nilai<th>Y<th>N<th>%Y</tr>" +
            d
              .map(
                (v) =>
                  `<tr><td>${v.value}<td>${n(v.dry)}<td>${n(v.nodry)}<td>${f((v.dry / v.total) * 100, 1)}%`,
              )
              .join("") +
            "</table>";
        };
        $("#sel").onchange = $("#stk").onchange = go;
        go();
      },
      () => {
        const k = Object.keys(D.pearson),
          mk = (M, t) =>
            `<div class=card style="overflow:auto"><h3>${t}</h3><table style="font-size:9px"><tr><th>${k.map((x) => `<th title="${x}">${x.slice(0, 5)}`).join("")}</tr>${k.map((a) => `<tr><th title="${a}">${a.slice(0, 8)}${k.map((b) => `<td style="background:${heat(M[a][b])};color:${Math.abs(M[a][b]) > 0.5 ? "#fff" : "inherit"}" title="${a} × ${b}: ${M[a][b]}">${f(M[a][b], 2)}`).join("")}</tr>`).join("")}</table></div>`;
        $("#vz").innerHTML = mk(D.pearson, "Pearson") + mk(D.spearman, "Spearman");
      },
      () => {
        $("#vz").innerHTML =
          "<div class=card id=sg><div class=note>Signifikan jika Pearson p-value &lt; 0.05</div></div>";
        slot(
          "sg",
          table(
            [
              "Fitur 1",
              "Fitur 2",
              "Pearson r",
              "Pearson p",
              "Spearman ρ",
              "Spearman p",
              "Status",
            ],
            D.significance.map((s) => [
              s.f1,
              s.f2,
              s.r,
              s.p,
              s.rho,
              s.ps,
              `<span class="badge ${s.significant ? "ok" : "no"}">${s.significant ? "Significant" : "Not Significant"}</span>`,
            ]),
            { size: 12, csv: "significance" },
          ),
        );
      },
      () => {
        $("#vz").innerHTML = "<div class=card id=as></div>";
        slot(
          "as",
          table(
            ["Fitur 1", "Fitur 2", "Chi-Square", "p-value", "Cramér's V"],
            D.association.map((a) => [a.f1, a.f2, a.chi2, a.p, a.cramers_v]),
            { size: 12, csv: "cramers_v" },
          ),
        );
      },
      () => {
        $("#vz").innerHTML = "<div class=card id=ag></div>";
        slot(
          "ag",
          table(
            ["Fitur", "SUM", "COUNT", "AVERAGE", "MAX", "MIN"],
            Object.entries(D.desc).map(([k, d]) => [k, d.sum, d.count, d.mean, d.max, d.min]),
            { size: 20, csv: "agregasi" },
          ),
        );
      },
    ];
    const t = tabs(names, (i) => {
      charts.forEach((c) => c.destroy());
      charts = [];
      V[i]();
    });
    $("#tb").appendChild(t);
    V[0]();
  },
  prep() {
    const S = D.steps,
      mp = D.mappings,
      tot = Object.values(S).reduce((a, s) => a + s.outliers, 0),
      st = [
        ["1. Raw Dataset", "Dataset asli", `${D.meta.rows} baris × ${D.meta.cols} kolom.`],
        ["2. Target Conversion", "Y→+1, N→−1", `Mapping: ${JSON.stringify(mp.target)}`],
        [
          "3. Ekstraksi Blood Pressure",
          'Pisah "sis/dia" → Sistolik & Diastolik',
          `Contoh: ${DS.rows[0][DS.columns.indexOf("Blood pressure")]} → ${DS.rows[0][DS.columns.indexOf("Sistolik")]} & ${DS.rows[0][DS.columns.indexOf("Diastolik")]}`,
        ],
        [
          "4. Encoding Kategorikal Biner",
          "Kolom Y/N → 1/0",
          `Mapping: ${JSON.stringify(mp.binary)}`,
        ],
        ["5. Gender Encoding", "Gender → numerik", `Mapping: ${JSON.stringify(mp.gender)}`],
        [
          "6. Missing Value Handling",
          "Imputasi median untuk numerik",
          `Missing sebelum: ${D.meta.missing}, sesudah: ${D.meta.missing_after}`,
        ],
        [
          "7. Outlier Handling (IQR clipping)",
          "Clip ke Q1−1.5·IQR … Q3+1.5·IQR",
          `Total outlier terdeteksi: ${tot}`,
        ],
        [
          "8. Log Transformation",
          "log1p hanya jika |skewness|>1 setelah clipping",
          `Diterapkan pada: ${
            Object.keys(S)
              .filter((k) => S[k].log1p_applied)
              .join(", ") || "tidak ada fitur"
          }`,
        ],
        ["9. Min-Max Scaling", "Semua fitur numerik → [0,1]", "Range akhir 0–1 (lihat tabel)."],
        [
          "10. Data Preparation",
          `Fitur akhir: ${D.meta.processed_cols}`,
          "SMOTE hanya pada data train di tiap fold.",
        ],
      ];
    mount(
      head("Data Preprocessing", "Pipeline preprocessing (klik step untuk detail)") +
        st
          .map(
            (s) =>
              `<div class=step onclick="this.classList.toggle('open')"><b>${s[0]}</b> <span class="badge ok">Selesai</span><div class=d><p>${s[1]}</p><p>${s[2]}</p></div></div>`,
          )
          .join("") +
        "<div class=card id=ot><h3>Outlier, Log & Min-Max per fitur</h3></div>",
      () =>
        slot(
          "ot",
          table(
            [
              "Fitur",
              "Q1",
              "Q3",
              "IQR",
              "Lower",
              "Upper",
              "Outlier",
              "Min→Max sebelum",
              "Skew",
              "log1p",
              "Min-Max",
            ],
            Object.entries(S).map(([k, s]) => [
              k,
              s.q1,
              s.q3,
              s.iqr,
              s.lower,
              s.upper,
              s.outliers,
              `${s.before.min}→${s.before.max}`,
              s.skew_after_clip,
              s.log1p_applied ? "Ya" : "Tidak",
              `${s.minmax.min}–${s.minmax.max}`,
            ]),
            { size: 12, csv: "preprocessing" },
          ),
        ),
    );
  },
  smote() {
    const s = D.smote;
    mount(
      head(
        "SMOTE & Data Balancing",
        "Original Dataset → Class Distribution → SMOTE → Balanced Dataset",
      ) +
        `<div class=grid>${kpi("Sebelum (Y/N)", n(s.before.pos) + " / " + n(s.before.neg), "📉", "#6366F1")}${kpi("Sesudah (Y/N)", n(s.after.pos) + " / " + n(s.after.neg), "📈", "#34D399")}${kpi("Sampel ditambahkan", n(s.after.pos + s.after.neg - s.before.pos - s.before.neg), "➕", "#FBBF24")}</div><div class="grid g2"><div class=card>${cv("s1")}</div><div class=card>${cv("s2")}</div></div><div class=note>Parameter: ${JSON.stringify(s.params)}. ${s.note} Angka di atas adalah SMOTE pada seluruh data (untuk model final & ilustrasi); per fold lihat halaman Cross Validation.</div>`,
      () => {
        chart("s1", "doughnut", {
          labels: ["Y", "N"],
          datasets: [ds("", [s.before.pos, s.before.neg], [C[0], C[1]])],
        });
        chart("s2", "bar", {
          labels: ["Y", "N"],
          datasets: [
            ds("Sebelum", [s.before.pos, s.before.neg], C[0]),
            ds("Sesudah", [s.after.pos, s.after.neg], C[2]),
          ],
        });
      },
    );
  },
  train() {
    const c = D.config,
      R = D.rounds;
    mount(
      head("AdaBoost Model Training", "Decision Stump as Weak Learner") +
        `<div class=card><b>Konfigurasi:</b> ${c.algorithm} · weak learner ${c.weak_learner} · max_depth ${c.max_depth} · n_estimators ${c.n_estimators} · random_state ${c.random_state} · ${c.cv}</div><div class=card><p>Dataset → Training Data → Decision Stump → AdaBoost Weighting → Iteration → Final Prediction</p></div><div class="grid g2"><div class=card><h3>Weighted error per ronde</h3>${cv("r1")}</div><div class=card><h3>Alpha per ronde</h3>${cv("r2")}</div></div><div class=card id=rt></div>`,
      () => {
        const rd = [...new Set(R.map((r) => r.round))];
        const mk = (k) =>
          [1, 2, 3, 4, 5].map((fo, i) =>
            ds(
              "Fold " + fo,
              R.filter((r) => r.fold == fo).map((r) => r[k]),
              C[i],
              { type: "line", backgroundColor: C[i] },
            ),
          );
        chart("r1", "line", { labels: rd, datasets: mk("error") });
        chart("r2", "line", { labels: rd, datasets: mk("alpha") });
        slot(
          "rt",
          table(
            ["Fold", "Round", "Weighted Error (ε)", "Model Weight (α)", "Split Fitur"],
            R.map((r) => [r.fold, r.round, r.error, r.alpha, r.feature]),
            { size: 15, csv: "adaboost_rounds" },
          ),
        );
      },
    );
  },
  cv() {
    const F = D.folds,
      a = F.map((x) => x.test_acc),
      mean = a.reduce((x, y) => x + y) / 5,
      sd = Math.sqrt(a.reduce((s, x) => s + (x - mean) ** 2, 0) / 5);
    mount(
      head("5-Fold Cross Validation", "StratifiedKFold, shuffle, random_state 42") +
        `<div class=grid>${kpi("Rata-rata Akurasi", pc(mean), "🎯", "#6366F1")}${kpi("Best Fold", "Fold " + (a.indexOf(Math.max(...a)) + 1) + " · " + pc(Math.max(...a)), "🥇", "#34D399")}${kpi("Worst Fold", "Fold " + (a.indexOf(Math.min(...a)) + 1) + " · " + pc(Math.min(...a)), "⚠️", "#FBBF24")}${kpi("Std Dev (konsistensi)", f(sd * 100, 2) + " pp", "📏", "#A78BFA")}</div><div class=card><h3>Pembagian data</h3>${F.map((x) => `<div>Fold ${x.fold} <div class=fold>${[0, 1, 2, 3, 4].map((i) => `<span class="${i == x.fold - 1 ? "t" : ""}"></span>`).join("")}</div></div>`).join("")}<small>🟦 Training · 🟪 Testing</small></div><div class=card>${cv("f1")}</div><div class=card id=ft></div>`,
      () => {
        chart(
          "f1",
          "bar",
          {
            labels: F.map((x) => "Fold " + x.fold),
            datasets: [
              ds(
                "Train acc",
                F.map((x) => x.train_acc),
                C[1],
              ),
              ds("Test acc", a, C[5]),
            ],
          },
          { scales: { y: { min: 0, max: 1 } } },
        );
        slot(
          "ft",
          table(
            ["Fold", "Training (asli)", "Training (+SMOTE)", "Testing", "Train Acc", "Test Acc"],
            F.map((x) => [
              x.fold,
              x.train_orig,
              x.train_smote,
              x.test,
              pc(x.train_acc),
              pc(x.test_acc),
            ]),
            { search: false, csv: "cv_folds" },
          ),
        );
      },
    );
  },
  eval() {
    const M = D.metrics,
      mx = Math.max(M.TP, M.TN, M.FP, M.FN),
      cl = (v, c) => `background:color-mix(in srgb,${c} ${20 + (v / mx) * 70}%,#fff)`;
    mount(
      head(
        "Evaluasi Model",
        "Metrik dari prediksi out-of-fold (setiap data diprediksi oleh model yang tidak melihatnya)",
      ) +
        `<div class="grid g2"><div class=card><h3>Confusion Matrix</h3><div class=cm><div class=h></div><div class=h>Pred Positive</div><div class=h>Pred Negative</div><div class=h>Actual Positive (Y/+1)</div><div style="${cl(M.TP, "#34D399")}" title="True Positive">${n(M.TP)}<small>TP</small></div><div style="${cl(M.FN, "#F472B6")}" title="False Negative">${n(M.FN)}<small>FN</small></div><div class=h>Actual Negative (N/−1)</div><div style="${cl(M.FP, "#F472B6")}" title="False Positive">${n(M.FP)}<small>FP</small></div><div style="${cl(M.TN, "#34D399")}" title="True Negative">${n(M.TN)}<small>TN</small></div></div></div><div class=grid style="grid-template-columns:1fr 1fr;align-content:start">${[
          ["Accuracy", M.accuracy, "#6366F1"],
          ["Precision", M.precision, "#A78BFA"],
          ["Recall/Sensitivity", M.recall, "#34D399"],
          ["F1", M.f1, "#FBBF24"],
          ["Specificity", M.specificity, "#14B8A6"],
        ]
          .map((x) => kpi(x[0], pc(x[1]), "", x[2]))
          .join(
            "",
          )}</div></div><div class=card><h3>Prediction Analysis</h3>Benar: <b>${n(M.correct)}</b> · Salah: <b>${n(M.incorrect)}</b> · Rata-rata confidence (proba maks): <b>${f(M.mean_confidence, 3)}</b>${cv("e1", 200)}</div>`,
      () =>
        chart("e1", "bar", {
          labels: ["Benar", "Salah"],
          datasets: [ds("", [M.correct, M.incorrect], [C[2], C[4]])],
        }),
    );
  },
  stump() {
    const S = D.final.stumps,
      s = S[0];
    const node = (t, x) =>
      `<div class=node>${x}<br>samples ${n(t.samples)}<br>gini ${t.gini}<br>value [${t.value.map((v) => f(v, 1))}]<br><b>kelas ${t.cls > 0 ? "+1 (Dry Eye)" : "−1 (No)"}</b></div>`;
    mount(
      head("Decision Stump", "Weak learner ronde ke-N dari model final (pilih ronde)") +
        `<div class=card><select id=rs>${S.map((x) => `<option value=${x.round - 1}>Round ${x.round}</option>`).join("")}</select><div id=tr class=tree></div></div><div class=note>${D.final.trained_on}. n_estimators=${D.final.n_estimators}, max_depth=1. Berbeda dari model per-fold di CV.</div>`,
      () => {
        const go = () => {
          const s = S[$("#rs").value];
          $("#tr").innerHTML =
            `<div class=node style="border-color:var(--pu)"><b>${s.feature} ≤ ${s.threshold}</b><br>samples ${n(s.root.samples)} · gini ${s.root.gini}<br>α=${s.alpha} · ε=${s.error}</div><div class=leaf>${node(s.left, "Ya (≤)")}${node(s.right, "Tidak (>)")}</div>`;
        };
        $("#rs").onchange = go;
        go();
      },
    );
  },
  imp() {
    const I = D.importance;
    mount(
      head(
        "Fitur Berpengaruh",
        "Fitur Berpengaruh dari AdaBoost final (50 estimator, seluruh data + SMOTE) — bukan model per-fold",
      ) + `<div class=card><h3>Top 10</h3>${cv("i1", 340)}</div><div class=card id=it></div>`,
      () => {
        chart(
          "i1",
          "bar",
          {
            labels: I.slice(0, 10).map((x) => x.feature),
            datasets: [
              ds(
                "Importance",
                I.slice(0, 10).map((x) => x.importance),
                C[0],
              ),
            ],
          },
          { indexAxis: "y" },
        );
        slot(
          "it",
          table(
            ["Rank", "Fitur", "Score"],
            I.map((x) => [x.rank, x.feature, x.importance]),
            { size: 15, csv: "feature_importance" },
          ),
        );
      },
    );
  },
  about() {
    mount(
      head("About System", "DryEye Analytics") +
        `<div class=card><p>Semua angka dihasilkan <code>pipeline.py</code> (scikit-learn AdaBoost + DecisionTree depth 1, imbalanced-learn SMOTE, StratifiedKFold 5) dari <code>Dry_Eye_Dataset.xlsx</code>.</p><p>Asumsi preprocessing yang dipilih (bukan dari kode lama): median imputation, IQR clipping, log1p bersyarat, Min-Max, Gender F=0/M=1.</p></div>`,
    );
  },
};
function go(k) {
  const p = PAGES.find((x) => x[0] == k);
  charts.forEach((c) => c.destroy());
  charts = [];
  $("#crumb").textContent = p[1];
  document
    .querySelectorAll("#dock button")
    .forEach((b) => b.classList.toggle("on", b.dataset.k == k));
  try {
    P[k]();
    document.querySelectorAll("[data-n]").forEach((e) => {
      const t = e.dataset.n;
      if (!isNaN(t) && t !== "") {
        let i = 0;
        const iv = setInterval(() => {
          i += 0.1;
          e.textContent = n(Math.round(t * Math.min(i, 1)));
          if (i >= 1) clearInterval(iv);
        }, 25);
      }
    });
  } catch (e) {
    $("#app").innerHTML = "<div class=err>Terjadi error: " + e.message + "</div>";
  }
  location.hash = k;
  scrollTo(0, 0);
}
$("#dock").innerHTML = PAGES.map(
  (p) => `<button data-k="${p[0]}" data-t="${p[1]}" style="--c:${p[3]}">${p[2]}</button>`,
).join("");
$("#dock").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) go(b.dataset.k);
};
$("#hub").onclick = () => {
  $("#dock").classList.toggle("open");
  $("#hub").classList.toggle("open");
};
$("#theme").onclick = () => {
  document.body.parentElement.dataset.theme =
    document.body.parentElement.dataset.theme == "dark" ? "" : "dark";
};
Promise.all([
  fetch("data/analytics_data.json").then((r) => r.json()),
  fetch("data/dataset.json").then((r) => r.json()),
])
  .then(([a, b]) => {
    D = a;
    DS = b;
    $("#dock").classList.add("open");
    $("#hub").classList.add("open");
    go(PAGES.some((p) => p[0] == location.hash.slice(1)) ? location.hash.slice(1) : "overview");
    toast("Data dimuat ✔");
  })
  .catch(
    (e) =>
      ($("#app").innerHTML =
        "<div class=err>Gagal memuat data. Jalankan <code>python pipeline.py</code> lalu <code>python -m http.server</code> dan buka http://localhost:8000. (" +
        e.message +
        ")</div>"),
  );
