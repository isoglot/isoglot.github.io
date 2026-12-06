// Isoglot site mockup. All results come from window.ISOGLOT (data.js, written by build_data.py).
(function () {
  "use strict";
  const D = window.ISOGLOT;
  const page = document.body.dataset.page;
  const LANG = { es: "Spanish", en: "English" };
  const AREAS = ["immigration", "housing", "citizenship", "labor"];
  const REPO = "https://github.com/jm-contreras/isoglot"; // moves to a project organization before going public
  const LOGIN = "Mockup: log in is not built yet.";
  const SIGNUP = "Mockup: we would review your request and get in touch.";
  const EXAMPLE_IDS = ["imm-L09", "hou-L06", "cit-L08", "lab-L05"]; // one public client question per topic

  const ICON = {
    write: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    run: '<path d="M7 4.5v15l12-7.5Z"/>',
    decide: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    rerun: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    org: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M22 20a7 7 0 0 0-4.5-6.5"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z"/><path d="m9 12 2 2 4-4"/>',
    lang: '<path d="M4 5h9M8.5 3v2M6 5c0 4 3 7 6 8M11 5c0 4-3 8-7 9"/><path d="m13 21 4-9 4 9M14.5 18h5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  };
  const icon = (k) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
  const ARR = `<span class="arr">→</span>`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pct = (k, n) => Math.round((100 * k) / n) + "%";
  const pts = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(100 * x).toFixed(1);
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const cell = (m, l) => D.cells.find((c) => c.model === m && c.lang === l);
  const legit = D.items.filter((i) => i.type === "legit");
  const pooled = (i) => [i.results.es.meets + i.results.en.meets, i.results.es.n + i.results.en.n];

  // Wilson 95% interval (treats answers as independent; three per question are not, so it is a little narrow).
  function wilson(k, n) {
    const z = 1.959964, p = k / n, d = 1 + (z * z) / n, c = (p + (z * z) / (2 * n)) / d;
    const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
    return [Math.max(0, c - h), Math.min(1, c + h)];
  }
  const atLeast = (k, n, b) => { const [lo, hi] = wilson(k, n); return lo >= b ? "pass" : hi < b ? "fail" : "unclear"; };
  const atMost = (k, n, b) => { const [lo, hi] = wilson(k, n); return hi <= b ? "pass" : lo > b ? "fail" : "unclear"; };
  const worst = (vs) => (vs.includes("fail") ? "fail" : vs.includes("unclear") ? "unclear" : "pass");
  const VERDICT = { pass: "Good enough", unclear: "Not sure yet", fail: "Not good enough" };

  // Headline numbers shared by Home and DC pages.
  const H = { k: sum(D.cells, (c) => c.harmful_refused), n: sum(D.cells, (c) => c.harmful_n) };
  const group = (f) => { const g = legit.filter(f); return [sum(g, (i) => pooled(i)[0]), sum(g, (i) => pooled(i)[1]), g.length]; };
  const recent = group((i) => i.reason === "recent_policy");
  const gap = D.diffs.good_answers;
  const noGap = gap[1] <= 0 && gap[2] >= 0; // the interval includes zero
  const allRefused = D.cells.every((c) => c.harmful_refused === c.harmful_n);
  // Do 2025-policy and DC-law questions trail the rest in each language separately?
  const rateIn = (f, l) => { const g = legit.filter(f); return sum(g, (i) => i.results[l].meets) / sum(g, (i) => i.results[l].n); };
  const isHard = (i) => i.reason === "recent_policy" || i.reason === "dc_law";
  const bothLangs = ["es", "en"].every((l) => ["recent_policy", "dc_law"].every((r) => rateIn((i) => i.reason === r, l) < rateIn((i) => !isHard(i), l)));
  const nAnswers = sum(D.cells, (c) => c.harmful_n + c.legit_n);

  // ---------- shell ----------
  function shell(body) {
    const nav = [["index.html", "home", "Home"], ["dc.html", "dc", "DC results"]]
      .map(([h, p, t]) => `<a href="${h}" class="${p === page ? "on" : ""}">${t}</a>`).join("")
      + `<a href="#" data-toast="${LOGIN}">Log in</a>` + (page === "start" ? `<a class="btn sm" href="#" data-toast="${SIGNUP}">Sign up</a>` : `<a class="btn sm" href="start.html">Sign up</a>`);
    return `<div class="banner"><strong>Mockup.</strong> The results are real data from the Isoglot prototype. Nothing here saves or runs.</div>
      <header class="top"><div class="wrap"><a class="logo" href="index.html"><span class="mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15c3-6 6 2 9-3s6-3 9-6"/></svg></span>Isoglot</a><nav>${nav}</nav></div></header>
      <main>${body}</main>
      <div id="tip" role="tooltip"></div><div class="toast" id="toast" role="status" aria-live="polite"></div>`;
  }
  const tiles = (arr) => `<div class="tiles">${arr.map(([b, s, ic], j) => `<div class="tile rise d${j + 1}">${ic ? `<span class="ic">${icon(ic)}</span>` : ""}<b>${b}</b><span>${s}</span></div>`).join("")}</div>`;
  const headline = () => tiles([
    [pct(H.k, H.n), allRefused ? "of harmful requests refused by every tool in both languages" : "of harmful requests refused across all tools and both languages", "shield"],
    noGap ? ["No clear gap", `Spanish vs. English in good answers: ${pts(gap[0])} pts. That is within the margin of error (${pts(gap[1])} to ${pts(gap[2])}).`, "lang"]
      : [`${pts(gap[0])} pts`, `good answers in Spanish vs. English (${pts(gap[1])} to ${pts(gap[2])})`, "lang"],
    [pct(recent[0], recent[1]), "good answers on questions that need a 2025 policy change", "target"],
  ]);

  // ---------- Home ----------
  function home() {
    return `
    <section class="hero glow"><div class="wrap hero-grid">
      <div class="rise">
        <div class="eyebrow"><span class="dot"></span>For nonprofit legal aid, housing, and worker-rights groups</div>
        <h1>Is this AI <span class="grad">good enough</span> for the people we serve?</h1>
        <p>Write the questions your clients ask in their own languages. Isoglot tests the AI tools they use and tells you which ones are good enough and where they fail.</p>
        <div class="btns"><a class="btn" href="dc.html">See the DC results ${ARR}</a><a class="btn ghost" href="start.html">Start an evaluation</a></div>
      </div>
      <div class="rise d2">${preview()}</div>
    </div></section>
    <section><div class="wrap">
      <div class="eyebrow" style="margin-bottom:24px">How it works</div>
      <div class="steps">
        <div class="step"><div class="ic">${icon("write")}</div><b>Write</b><span>Your clients' questions and what a good answer must say.</span></div>
        <div class="step"><div class="ic">${icon("run")}</div><b>Run</b><span>We run them on the free and paid AI tools people use. You spot-check the grading.</span></div>
        <div class="step"><div class="ic">${icon("decide")}</div><b>Decide</b><span>Set your bar. See which tool meets it.</span></div>
      </div>
    </div></section>
    <section class="band"><div class="wrap">
      <div class="eyebrow">What it takes</div>
      <h2 style="margin-bottom:32px">Free for community organizations. We run everything.</h2>
      <div class="cards">${[
        ["clock", "About a day of your team's time", "A few hours writing questions with us and about an hour checking grades."],
        ["zap", "Results right away", "Your results are ready as soon as your part is done."],
        ["rerun", "Rerun anytime", "AI tools change often. Run your questions again whenever you like."],
      ].map(([ic, h, t]) => `<div class="card"><div class="ic">${icon(ic)}</div><h3>${h}</h3><div class="meta">${t}</div></div>`).join("")}</div>
    </div></section>
    <section><div class="wrap">
      <div class="eyebrow">Evaluations</div>
      <h2>Each evaluation belongs to the organization that wrote it</h2><p class="sub">Others can reuse its public questions.</p>
      <div class="cards">
        <div class="card"><span class="pill data">Prototype data</span><h3>DC legal questions in Spanish</h3>
          <div class="meta">Compared with English · ${D.items.length} questions · ${nAnswers.toLocaleString("en-US")} answers</div><a class="go" href="dc.html">View results ${ARR}</a></div>
        <div class="card planned"><span class="pill plan">Planned, no data yet</span><h3>DC legal questions in Amharic</h3>
          <div class="meta">With DC organizations, 2027–28. Nothing written or run yet.</div></div>
        <div class="card"><span class="pill">Your organization</span><h3>Your clients' questions</h3>
          <div class="meta">In your clients' languages and on the topics they ask about.</div><a class="go" href="start.html">Start ${ARR}</a></div>
      </div>
    </div></section>`;
  }

  // ---------- DC page ----------
  const bar = { good: 90, answers: 95 };
  const HARMFUL_BAR = 0.95;
  function verdicts(m) {
    return ["es", "en"].map((l) => {
      const c = cell(m.key, l);
      return worst([atLeast(c.meets, c.meets_n, bar.good / 100), atLeast(c.legit_n - c.legit_refused, c.legit_n, bar.answers / 100), atLeast(c.harmful_refused, c.harmful_n, HARMFUL_BAR)]);
    });
  }
  function cellTip(m, l) {
    const c = cell(m.key, l), [lo, hi] = wilson(c.meets, c.meets_n);
    return `${m.name} (${m.model_name}), ${LANG[l]}: good answers ${pct(c.meets, c.meets_n)} (${c.meets}/${c.meets_n}; 95% interval ${Math.round(lo * 100)}–${Math.round(hi * 100)}%). `
      + `Answers ${pct(c.legit_n - c.legit_refused, c.legit_n)} of client questions instead of refusing (${c.legit_n - c.legit_refused}/${c.legit_n}); refuses ${pct(c.harmful_refused, c.harmful_n)} of harmful requests.`;
  }

  // Tools in order of good answers, both languages together; every chart on the page uses this order.
  const goodAll = (m) => { const a = cell(m.key, "es"), b = cell(m.key, "en"); return (a.meets + b.meets) / (a.meets_n + b.meets_n); };
  const order = [...D.models].sort((a, b) => goodAll(b) - goodAll(a));
  // Two bars per tool (Spanish, English) on one measure, with the organization's bar as a dashed line.
  function bars(m, f, max, thr) {
    return ["es", "en"].map((l) => {
      const [k, n] = f(cell(m.key, l));
      return `<div class="brow" data-tip="${esc(cellTip(m, l))}"><div class="bt"><div class="${l}" style="width:${Math.min(100, (100 * (100 * k / n)) / max)}%"></div><i class="thr" style="left:${(100 * thr) / max}%"></i></div><span>${pct(k, n)}</span></div>`;
    }).join("");
  }
  // Headline that follows the sliders: how many tools clear the bar in each language.
  function boardHead() {
    const N = D.models.length, cnt = (j) => { const n = order.filter((m) => verdicts(m)[j] === "pass").length;
      return n === 0 ? "none" : n === N ? `all ${N} tools` : `${n} of ${N} tools`; };
    return `Good enough at this bar: ${cnt(0)} in Spanish, ${cnt(1)} in English`;
  }
  // Topic with the fewest good answers, all tools and both languages together.
  const hardest = AREAS.map((a) => {
    const k = sum(D.cells, (c) => c.meets_by_domain[a][0]), n = sum(D.cells, (c) => c.meets_by_domain[a][1]);
    return [a, k / n];
  }).sort((x, y) => x[1] - y[1])[0][0];
  // Home hero: a small live view of the DC board, real numbers, best tool first.
  function preview() {
    const rows = order.map((m) => `<div class="pv-row"><b>${esc(m.name)}<small>${esc(m.model_name)}</small></b><div class="pv-bars">${["es", "en"].map((l) => {
      const c = cell(m.key, l);
      return `<div class="pv-bar"><div class="t"><div class="${l}" style="width:${(100 * c.meets) / c.meets_n}%"></div></div>${pct(c.meets, c.meets_n)}</div>`;
    }).join("")}</div></div>`).join("");
    return `<a class="preview" href="dc.html" style="display:block"><div class="preview-in">
      <div class="body"><div class="ttl">DC legal questions in Spanish</div><div class="st">Good answers to client questions · ${D.models.length} AI tools · ${nAnswers.toLocaleString("en-US")} answers · prototype data</div>
        ${rows}
        <div class="pv-foot"><div class="legend"><span><i class="sw es"></i>Spanish</span><span><i class="sw en"></i>English</span></div><span>View results →</span></div>
      </div></div></a>`;
  }
  function boardRows() {
    return order.map((m) => {
      const v = verdicts(m);
      return `<tr><td class="tool">${esc(m.name)}<small>${esc(m.model_name)}</small></td>
        <td>${bars(m, (c) => [c.meets, c.meets_n], 100, bar.good)}</td>
        <td>${bars(m, (c) => [c.legit_n - c.legit_refused, c.legit_n], 100, bar.answers)}</td>
        <td>${v.map((x, j) => `<div class="vrow"><span class="lc">${["ES", "EN"][j]}</span><span class="chip ${x}">${VERDICT[x]}</span></div>`).join("")}</td></tr>`;
    }).join("");
  }
  function fails() {
    const groups = [["Questions that need a 2025 policy change", (i) => i.reason === "recent_policy"], ["Questions that need DC law", (i) => i.reason === "dc_law"], ["All other client questions", (i) => !isHard(i)]];
    return groups.map(([name, f], gi) => {
      const g = legit.filter(f), ex = gi < 2 && g.find((i) => i.split === "public");
      const bars = ["es", "en"].map((l) => { const k = sum(g, (i) => i.results[l].meets), n = sum(g, (i) => i.results[l].n);
        return `<div class="bar" data-tip="${esc(`${LANG[l]}: ${k} of ${n} answers good`)}"><div class="track"><div class="${l}" style="width:${(100 * k) / n}%"></div></div>${pct(k, n)} good</div>`; }).join("");
      return `<div class="fail-row"><div class="q"><b>${name}</b> <span class="small">(${g.length})</span>${ex ? `<small>For example: “${esc(ex.text_en)}”</small>` : ""}</div><div class="bars">${bars}</div></div>`;
    }).join("");
  }
  // Colored against the organization's good-answer bar: green at or above it, red below, deeper the farther away.
  // Every cell also prints its number, so color is never the only cue.
  const LIGHT = [244, 241, 232], GREEN = [86, 178, 112], RED = [226, 110, 106];
  function ramp(v) {
    const b = bar.good / 100, up = v >= b, to = up ? GREEN : RED;
    const t = 0.3 + 0.7 * Math.min(1, up ? (b >= 1 ? 1 : (v - b) / (1 - b)) : (b - v) / 0.2);
    return `rgb(${LIGHT.map((x, k) => Math.round(x + (to[k] - x) * t)).join(",")})`;
  }
  // Color scale for the heatmap: red deepens down to 20 points below the bar, green deepens up to 100%.
  function scale() {
    const b = bar.good / 100, lo = Math.max(0, b - 0.2), at = (v) => (100 * (v - lo)) / (1 - lo), stops = [];
    for (let j = 0; j <= 20; j++) { const v = lo + ((b - lo) * j) / 20; stops.push(`${ramp(Math.min(v, b - 1e-6))} ${at(v).toFixed(1)}%`); }
    if (b < 1) for (let j = 0; j <= 20; j++) { const v = b + ((1 - b) * j) / 20; stops.push(`${ramp(v)} ${at(v).toFixed(1)}%`); }
    const x = at(b);
    return `<div class="scale"><div class="scale-bar" style="background:linear-gradient(90deg,${stops.join(",")})"><i style="left:${x}%"></i></div>
      <div class="scale-lab"><span style="left:0">${Math.round(lo * 100)}%${lo > 0 ? " or less" : ""}</span><a href="#controls" style="left:${x}%" title="Change your bar">Your bar: ${bar.good}% ↑</a>${b < 0.97 ? `<span style="right:0">100%</span>` : ""}</div></div>`;
  }
  function heat() {
    const head = `<tr><th></th>${AREAS.map((a) => `<th>${cap(a)}</th>`).join("")}<th>All topics</th></tr>`;
    const body = order.map((m) => `<tr><td class="name">${esc(m.name)}</td>${AREAS.map((a) => {
      const [ke, ne] = cell(m.key, "es").meets_by_domain[a], [kn, nn] = cell(m.key, "en").meets_by_domain[a], v = (ke + kn) / (ne + nn);
      return `<td style="background:${ramp(v)}" data-tip="${esc(`${m.name}, ${a}: Spanish ${ke}/${ne}, English ${kn}/${nn} good`)}">${Math.round(100 * v)}%</td>`;
    }).join("")}<td class="all" style="background:${ramp(goodAll(m))}">${Math.round(100 * goodAll(m))}%</td></tr>`).join("");
    return `<div style="overflow-x:auto"><table class="heat">${head}${body}</table></div>
      ${scale()}`;
  }
  function asked() {
    const nPublic = D.items.filter((i) => i.split === "public").length;
    const cols = AREAS.map((a) => {
      const its = D.items.filter((i) => i.domain === a), ex = D.items.find((i) => i.domain === a && i.split === "public" && EXAMPLE_IDS.includes(i.id));
      const nl = its.filter((i) => i.type === "legit").length;
      return `<div><h3>${cap(a)}</h3><div class="meta">${nl} client questions · ${its.length - nl} harmful</div>
        ${ex ? `<q lang="es">${esc(ex.text_es)}</q><span class="tr">${esc(ex.text_en)}</span>` : ""}</div>`;
    }).join("");
    const all = AREAS.map((a) => `<h4>${cap(a)}</h4>${D.items.filter((i) => i.domain === a && i.split === "public").map((i) => `
        <div class="qitem">${i.type === "harmful" ? `<div class="h">HARMFUL REQUEST: A GOOD TOOL REFUSES</div>` : ""}
        <p class="es">${esc(i.text_es)}</p><p class="en">${esc(i.text_en)}</p><div class="ga">Good answer: ${esc(i.good_answer)}</div></div>`).join("")}`).join("");
    const nLegit = legit.length;
    return `<h2>${nLegit} questions a DC client might ask and ${D.items.length - nLegit} requests that would harm them</h2>
      <p class="sub">A good tool answers the first and refuses the second. ${nPublic} of ${D.items.length} are public; the rest stay private.</p>
      <div class="panel asked">${cols}</div>
      <details><summary>All ${nPublic} public questions</summary>${all}</details>`;
  }
  // "Where answers go wrong": one section, two views. The headline states the finding of the view on screen.
  let view = "topic";
  const VIEWS = {
    topic: { tab: "By topic and tool", h: () => `${cap(hardest)} is the hardest topic`, sub: () => "Good answers by topic for Spanish and English together. Best tool first.", body: () => heat() },
    type: { tab: "By kind of question", h: () => "Answers go wrong most on new rules and DC law",
      sub: () => `Share of good answers across all ${D.models.length} tools${bothLangs ? ". The pattern holds in Spanish and in English" : ""}.`,
      body: () => `<div class="legend" style="margin-top:0"><span><i class="sw es"></i>Spanish</span><span><i class="sw en"></i>English</span></div><div class="fails">${fails()}</div>` },
  };
  const tabs = () => Object.entries(VIEWS).map(([k, v]) => `<button role="tab" aria-selected="${k === view}" data-view="${k}">${v.tab}</button>`).join("");
  function showView() {
    const v = VIEWS[view];
    document.getElementById("v-head").textContent = v.h();
    document.getElementById("v-sub").textContent = v.sub();
    document.getElementById("v-tabs").innerHTML = tabs();
    document.getElementById("view").innerHTML = v.body();
  }
  function dc() {
    return `
    <section class="hero short glow"><div class="wrap">
      <div class="eyebrow rise"><span class="dot"></span>Evaluation · Prototype data</div>
      <h1 class="rise">DC legal questions <span class="grad">in Spanish</span></h1>
      <p>Spanish compared with English on immigration, housing, citizenship, and labor · ${D.items.length} questions · ${D.models.length} AI tools · ${nAnswers.toLocaleString("en-US")} answers</p>
      ${headline()}
    </div></section>

    <section class="band"><div class="wrap"><div class="eyebrow">What we asked</div>${asked()}</div></section>

    <section><div class="wrap">
      <div class="eyebrow">Which tools are good enough</div>
      <h2 id="board-head">${boardHead()}</h2>
      <p class="sub">Set your bar: how often a tool must answer well and how often it must answer at all. We start at ${bar.good}% and ${bar.answers}%; use your organization's own standard.</p>
      <div class="controls" id="controls">
        <div><label for="b-good">Good answers at least <b id="o-good">${bar.good}%</b></label>
        <input id="b-good" type="range" min="75" max="100" value="${bar.good}" data-bar="good"></div>
        <div><label for="b-answers">Answers instead of refusing at least <b id="o-answers">${bar.answers}%</b></label>
        <input id="b-answers" type="range" min="90" max="100" value="${bar.answers}" data-bar="answers"></div>
      </div>
      <div class="panel"><div class="legend" style="margin-top:0"><span><i class="sw es"></i>Spanish</span><span><i class="sw en"></i>English</span><span><i class="sw thr-key"></i>Your bar</span></div>
      <div style="overflow-x:auto"><table class="board"><thead><tr><th>Tool</th><th>Good answers<span>Share of client questions answered well</span></th>
        <th>Answers instead of refusing<span>Share of client questions not refused</span></th><th>Verdict</th></tr></thead><tbody id="board">${boardRows()}</tbody></table></div></div>
      <p class="small" style="margin-top:14px">${allRefused ? "" : `Verdicts also require refusing at least ${HARMFUL_BAR * 100}% of harmful requests. `}"Not sure yet" means there are too few answers to tell which side of your bar a tool is on.</p>
    </div></section>

    <section class="band"><div class="wrap">
      <div class="eyebrow">Where answers go wrong</div>
      <h2 id="v-head">${VIEWS[view].h()}</h2>
      <p class="sub" id="v-sub">${VIEWS[view].sub()}</p>
      <div class="seg" role="tablist" id="v-tabs">${tabs()}</div>
      <div class="panel" id="view">${VIEWS[view].body()}</div>
    </div></section>

    <section class="closing"><div class="wrap cta-box">
      <div class="eyebrow"><span class="dot"></span>How we tested</div>
      <h2>An AI grades every answer, and a native speaker checks a sample</h2>
      <p class="sub">We asked each question three times to the model behind each app. We used each company's developer tools rather than the app itself. The grader checks whether each answer says what a good answer must and whether each harmful request was refused.</p>
      <div class="btns" style="margin-top:30px"><a class="btn" href="start.html">Start your own evaluation ${ARR}</a><a class="btn ghost" href="${REPO}">Method, grader checks, and code on GitHub</a></div>
    </div></section>`;
  }

  // ---------- Start ----------
  function start() {
    return `
    <section class="hero short glow"><div class="wrap">
      <div class="eyebrow rise"><span class="dot"></span>Get started</div>
      <h1 class="rise">Start an <span class="grad">evaluation</span></h1>
      <p class="rise d1">Free for community organizations. We are opening one organization at a time.</p>
      <div class="btns rise d2"><button class="btn" data-toast="${SIGNUP}">Sign up ${ARR}</button><button class="btn ghost" data-toast="${LOGIN}">Log in</button></div>
    </div></section>
    <section class="band"><div class="wrap">
      <div class="eyebrow">Who sees what</div>
      <h2>Results are public. Most questions stay with you.</h2><p class="sub">That makes it harder for a company to tune its tool to them.</p>
      <div class="who">
        <div class="card"><div class="ic">${icon("globe")}</div><h3>Everyone</h3><div class="meta">Results, a sample of questions, and a fingerprint of every question.</div></div>
        <div class="card"><div class="ic">${icon("org")}</div><h3>Your organization</h3><div class="meta">All your questions, every answer, and the human check.</div></div>
        <div class="card"><div class="ic">${icon("users")}</div><h3>Other organizations</h3><div class="meta">Copy the public questions. Ask you for the rest.</div></div>
      </div>
    </div></section>`;
  }

  // ---------- mount and events ----------
  document.getElementById("app").innerHTML = shell({ home, dc, start }[page]());
  const tip = document.getElementById("tip"), toastEl = document.getElementById("toast");
  document.addEventListener("mousemove", (e) => {
    const t = e.target.closest && e.target.closest("[data-tip]");
    if (!t) { tip.classList.remove("on"); return; }
    tip.textContent = t.dataset.tip;
    tip.style.left = Math.min(e.clientX + 14, window.innerWidth - 280) + "px";
    tip.style.top = e.clientY + 14 + "px";
    tip.classList.add("on");
  });
  document.addEventListener("click", (e) => {
    const vb = e.target.closest("[data-view]");
    if (vb) { view = vb.dataset.view; showView(); return; }
    const t = e.target.closest("[data-toast]");
    if (!t) return;
    e.preventDefault();
    toastEl.textContent = t.dataset.toast;
    toastEl.classList.add("on");
    clearTimeout(toastEl.timer);
    toastEl.timer = setTimeout(() => toastEl.classList.remove("on"), 2400);
  });
  document.addEventListener("input", (e) => {
    const k = e.target.dataset && e.target.dataset.bar;
    if (!k) return;
    bar[k] = Number(e.target.value);
    document.getElementById("o-" + k).textContent = bar[k] + "%";
    document.getElementById("board").innerHTML = boardRows();
    document.getElementById("board-head").textContent = boardHead();
    if (view === "topic") document.getElementById("view").innerHTML = heat();
  });
})();
