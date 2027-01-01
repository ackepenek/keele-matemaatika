// SPDX-License-Identifier: GPL-3.0-only
// Estonian grammar "math" app. Static, no build step.
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// "ev|de" -> ev<b>de</b>
const mark = s => String(s).split("|").map((x, i) => i % 2 ? "<b>" + esc(x) + "</b>" : esc(x)).join("");
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ---------- progress ----------
const KEY = "km2";
let P = { done: [], wrong: {} };
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
  if (Array.isArray(saved?.done)) P.done = saved.done.filter(id => typeof id === "string");
  if (saved?.wrong && typeof saved.wrong === "object" && !Array.isArray(saved.wrong)) {
    P.wrong = Object.fromEntries(Object.entries(saved.wrong).filter(([key, count]) =>
      /^[a-zA-Z0-9_-]+:\d+$/.test(key) && Number.isSafeInteger(count) && count > 0));
  }
} catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };

// ---------- data ----------
let CUR = null;          // curriculum.json
const WEEKS = {};        // week number -> week json
let wk = 1, day = 0;     // day: lesson index, or "review"
let steps = [], st = 0;

// ---------- speech ----------
let voice = null;
const hasTTS = "speechSynthesis" in window;
const loadV = () => {
  if (!hasTTS) { $("vo").textContent = "Bu tarayıcıda ses yok."; return; }
  voice = speechSynthesis.getVoices().find(v => /^et/i.test(v.lang)) || null;
  $("vo").textContent = voice ? "· mavi kutuya dokun, dinle" : "· bu cihazda Estonca ses yok";
};
if (hasTTS) speechSynthesis.onvoiceschanged = loadV;
const say = t => {
  if (!voice) return;
  try { const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
};

// ---------- diagrams ----------
const dir = m => {
  const c1 = "var(--blue)", a = "#ff5a4e";
  if (m === "in") return `<svg class="dg" viewBox="0 0 520 260" role="img" aria-label="İç yer halleri: içinde, içinden, içine">
 <rect x="170" y="50" width="180" height="160" rx="16" fill="var(--soft)" stroke="${c1}" stroke-width="5"/>
 <circle cx="260" cy="130" r="16" fill="${a}"/><text x="244" y="185" fill="${c1}">-s</text>
 <path class="ar" d="M300 110 L470 110" stroke="${a}" style="animation-delay:.6s"/><path class="ar" d="M455 98 L472 110 L455 122" stroke="${a}" style="animation-delay:1.3s"/><text x="430" y="90" fill="${a}">-st</text>
 <path class="ar" d="M40 150 L215 150" stroke="${c1}" style="animation-delay:1.6s"/><path class="ar" d="M200 138 L217 150 L200 162" stroke="${c1}" style="animation-delay:2.3s"/><text x="30" y="135" fill="${c1}">-sse</text></svg>`;
  return `<svg class="dg" viewBox="0 0 520 260" role="img" aria-label="Dış yer halleri: üstünde, üstünden, üstüne">
 <rect x="150" y="150" width="220" height="18" rx="6" fill="${c1}"/><rect x="170" y="168" width="14" height="70" fill="${c1}"/><rect x="336" y="168" width="14" height="70" fill="${c1}"/>
 <circle cx="260" cy="134" r="16" fill="${a}"/><text x="250" y="100" fill="${c1}">-l</text>
 <path class="ar" d="M290 130 Q380 60 470 120" stroke="${a}" style="animation-delay:.6s"/><text x="430" y="70" fill="${a}">-lt</text>
 <path class="ar" d="M40 60 Q120 40 225 128" stroke="${c1}" style="animation-delay:1.4s"/><text x="30" y="45" fill="${c1}">-le</text></svg>`;
};

// ---------- scene renderers ----------
const sceneHTML = s => {
  let h = `<h3>${esc(s.h)}</h3>`;
  if (s.k === "eq") h += `<div class="rows">${s.rows.map((r, i) => {
    const arrow = r[1] === "→";
    return `<div class="row" style="--i:${i}"><div class="eqn"><span class="tile">${esc(r[0])}</span><span class="op">${arrow ? "→" : "+"}</span>${arrow ? "" : `<span class="tile sx">${esc(r[1])}</span><span class="op">=</span>`}<span class="tile rs" tabindex="0" data-say="${esc(r[2])}">${esc(r[2])}</span></div><span class="tr">${mark(r[3])}</span></div>`;
  }).join("")}</div>`;
  if (s.k === "txt") h += `<div class="big et" tabindex="0" data-say="${esc(s.big)}">${esc(s.big)}</div>`;
  if (s.k === "dir") h += dir(s.mode);
  if (s.k === "ex") h += `<div class="ex">${s.ex.map((e, i) => `<div style="--i:${i}"><span class="et" tabindex="0" data-say="${esc(e[0])}">${esc(e[0])}</span><span>${mark(e[1])}</span></div>`).join("")}</div>`;
  if (s.n) h += `<p class="note">${esc(s.n)}</p>`;
  return h;
};

const buildHTML = step => {
  const b = step.s, picked = step.picked, res = step.res;
  const used = new Set(picked);
  let h = `<span class="tag">Kendin kur</span><h3>${esc(b.h)}</h3><p class="note">Parçalara sırayla dokun.</p>`;
  h += `<div class="slot ${res === true ? "y" : res === false ? "n" : ""}">${picked.map((i, pos) => `<span class="tile ${pos ? "sx" : ""}" style="--i:0">${esc(step.pool[i])}</span>`).join("")}</div>`;
  h += `<div class="pool">${step.pool.map((t, i) => `<button class="tile" data-t="${i}" ${used.has(i) || res !== undefined ? "disabled" : ""}>${esc(t)}</button>`).join("")}</div>`;
  if (res === undefined) h += `<button class="lnk" data-act="undo" ${picked.length ? "" : "disabled"}>Son parçayı sil</button>`;
  else {
    const word = b.ans.join("");
    h += `<p class="why">${res ? "Harika! " : "Doğrusu: "}<span class="et" tabindex="0" data-say="${esc(word)}">${esc(b.ans.join(" + "))} = <b>${esc(word)}</b></span></p>`;
    if (b.n) h += `<p class="note">${esc(b.n)}</p>`;
  }
  return h;
};

const quizHTML = step => {
  const q = step.q, a = step.a;
  let h = step.warm ? `<span class="tag">Isınma: eski konu</span>` : step.rev ? `<span class="tag">Haftalık tekrar</span>` : "";
  h += `<h3>${esc(q.q)}</h3><div class="opts">${step.order.map(i => `<button data-o="${i}" class="${a !== undefined ? (i === q.a ? "y" : (i === a ? "n" : "")) : ""}" ${a !== undefined ? "disabled" : ""}>${esc(q.o[i])}</button>`).join("")}</div>`;
  if (a !== undefined) h += `<p class="why">${a === q.a ? "Doğru! " : "Doğrusu: " + esc(q.o[q.a]) + ". "}${esc(q.why)}</p>`;
  return h;
};

// ---------- step builders ----------
const allQuestions = () => {
  const out = [];
  for (const w of Object.values(WEEKS)) for (const l of w.lessons) l.q.forEach((q, i) => out.push({ key: l.id + ":" + i, lid: l.id, q }));
  return out;
};
const quizStep = (q, key, extra) => Object.assign({ k: "quiz", q, key, order: shuffle(q.o.map((_, i) => i)) }, extra);
const buildStep = s => ({ k: "build", s, pool: shuffle(s.tiles), picked: [] });

const warmup = lid => {
  const pool = allQuestions().filter(x => P.done.includes(x.lid) && x.lid !== lid);
  const sorted = shuffle(pool).sort((a, b) => (P.wrong[b.key] || 0) - (P.wrong[a.key] || 0));
  return sorted.slice(0, 3).map(x => quizStep(x.q, x.key, { warm: true }));
};

const lessonSteps = l => {
  const s = warmup(l.id);
  for (const sc of l.sc) s.push(sc.k === "build" ? buildStep(sc) : { k: "scene", s: sc });
  l.q.forEach((q, i) => s.push(quizStep(q, l.id + ":" + i)));
  s.push({ k: "end", lesson: l });
  return s;
};

const reviewSteps = w => {
  const qs = [], bs = [];
  for (const l of w.lessons) { l.q.forEach((q, i) => qs.push(quizStep(q, l.id + ":" + i, { rev: true }))); l.sc.filter(x => x.k === "build").forEach(x => bs.push(buildStep(x))); }
  const s = shuffle(shuffle(qs).slice(0, 12).concat(shuffle(bs).slice(0, 5)));
  s.push({ k: "end", review: true });
  return s;
};

// ---------- render ----------
let dx = 0;
const render = () => {
  const w = WEEKS[wk], step = steps[st], total = steps.length;
  const title = day === "review" ? `${wk}. hafta: tekrar günü` : `${wk}. hafta, ${day + 1}. gün: ${w.lessons[day].t}`;
  $("lt").textContent = title;
  $("lm").textContent = `~10 dk · adım ${st + 1} / ${total}`;
  $("pb").style.width = ((st + 1) / total * 100) + "%";
  let h = "";
  if (step.k === "scene") h = sceneHTML(step.s);
  else if (step.k === "build") h = buildHTML(step);
  else if (step.k === "quiz") h = quizHTML(step);
  else {
    const qs = steps.filter(x => x.k === "quiz"), ok = qs.filter(x => x.a === x.q.a).length;
    const bs = steps.filter(x => x.k === "build"), bok = bs.filter(x => x.res === true).length;
    if (step.lesson && !P.done.includes(step.lesson.id)) { P.done.push(step.lesson.id); save(); renderDays(); }
    h = `<h3>Bitti: ${ok} / ${qs.length} soru, ${bok} / ${bs.length} kurma doğru</h3>`;
    if (step.lesson) {
      h += `<div class="big">Bugünün aha'sı</div><p class="note" style="font-size:19px;color:var(--ink)">${esc(step.lesson.aha)}</p>`;
      const nx = w.lessons[day + 1];
      h += `<p class="note">${nx ? "Yarın: " + esc(nx.t) : "Sırada: bu haftanın tekrar günü."}</p>`;
    } else h += `<p class="note">Yanlış yaptığın sorular, sonraki derslerin ısınma bölümünde tekrar gelecek.</p>`;
  }
  const sc = $("sc");
  sc.innerHTML = h;
  if (dx) { sc.style.setProperty("--dx", dx * 24 + "px"); sc.classList.remove("go"); void sc.offsetWidth; sc.classList.add("go"); $("vLesson").scrollTop = 0; dx = 0; }
  $("prev").disabled = st === 0;
  $("next").textContent = st >= total - 1 ? "Sonraki gün" : "İleri";
  $("next").disabled = (step.k === "quiz" && step.a === undefined) || (step.k === "build" && step.res === undefined);
};

const renderWeeks = () => {
  const ready = CUR.weeks.filter(x => WEEKS[x.n]);
  $("weeks").innerHTML = ready.map(x => `<button data-w="${x.n}" class="${x.n === wk ? "on" : ""}">${x.n}. hafta</button>`).join("");
};
const renderDays = () => {
  const w = WEEKS[wk];
  $("days").innerHTML = w.lessons.map((l, i) => `<button data-d="${i}" class="${i === day ? "on" : ""} ${P.done.includes(l.id) ? "done" : ""}" aria-label="${i + 1}. gün">${i + 1}</button>`).join("")
    + `<button data-d="review" class="${day === "review" ? "on" : ""}">Tekrar</button>`;
};
const showOn = id => { const b = $(id).querySelector(".on"); if (b) b.scrollIntoView({ block: "nearest", inline: "center" }); };
const renderMap = () => {
  $("months").innerHTML = CUR.months.map(m => `<div class="mo"><h3>${esc(m.t)}</h3><div class="lv">Seviye: ${esc(m.lv)}</div>${
    CUR.weeks.filter(x => x.m === m.n).map(x => `<div class="wk ${WEEKS[x.n] ? "ready" : ""}" ${WEEKS[x.n] ? `data-w="${x.n}" role="button" tabindex="0"` : ""}><b>${x.n}. hf</b><div>${esc(x.t)}${WEEKS[x.n] ? `<small>Hazır: ${WEEKS[x.n].lessons.length} ders + tekrar</small>` : ""}</div></div>`).join("")}</div>`).join("");
};

const open = (w, d) => {
  wk = w; day = d; st = 0;
  steps = d === "review" ? reviewSteps(WEEKS[w]) : lessonSteps(WEEKS[w].lessons[d]);
  dx = 1; showView("lesson"); renderWeeks(); renderDays(); render(); showOn("weeks"); showOn("days");
};
const nextLesson = () => {
  const ws = Object.keys(WEEKS).map(Number).sort((a, b) => a - b);
  if (day === "review") { const nw = ws.find(n => n > wk); open(nw || ws[0], 0); return; }
  if (day + 1 < WEEKS[wk].lessons.length) open(wk, day + 1); else open(wk, "review");
};

// ---------- events ----------
$("weeks").addEventListener("click", e => { const b = e.target.closest("button"); if (b) open(+b.dataset.w, 0); });
$("days").addEventListener("click", e => { const b = e.target.closest("button"); if (b) open(wk, b.dataset.d === "review" ? "review" : +b.dataset.d); });
const goPrev = () => { if (st > 0) { st--; dx = -1; render(); } };
const goNext = () => { if ($("next").disabled) return; if (st < steps.length - 1) { st++; dx = 1; render(); } else nextLesson(); };
$("prev").addEventListener("click", goPrev);
$("next").addEventListener("click", goNext);
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

// views: lesson / map
const showView = v => {
  const map = v === "map";
  $("vMap").hidden = !map; $("vLesson").hidden = map; $("ctl").hidden = map;
  $("weeks").hidden = map; $("days").hidden = map;
  $("mapb").setAttribute("aria-pressed", map); $("mapb").textContent = map ? "Derse dön" : "Harita";
};
$("mapb").addEventListener("click", () => showView($("vMap").hidden ? "map" : "lesson"));
$("months").addEventListener("click", e => { const w = e.target.closest("[data-w]"); if (w) open(+w.dataset.w, 0); });
$("months").addEventListener("keydown", e => {
  const w = e.target.closest("[data-w]");
  if (w && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(+w.dataset.w, 0); }
});

// swipe left / right on the lesson
let tx = null, ty = 0;
$("vLesson").addEventListener("touchstart", e => { if (e.target.closest(".pool,.opts")) { tx = null; return; } tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
$("vLesson").addEventListener("touchend", e => {
  if (tx === null) return;
  const ddx = e.changedTouches[0].clientX - tx, ddy = e.changedTouches[0].clientY - ty; tx = null;
  if (Math.abs(ddx) > 70 && Math.abs(ddx) > Math.abs(ddy) * 1.5) ddx < 0 ? goNext() : goPrev();
}, { passive: true });
$("sc").addEventListener("click", e => {
  const step = steps[st];
  const o = e.target.closest("button[data-o]");
  if (o && step.a === undefined) {
    step.a = +o.dataset.o;
    buzz(step.a === step.q.a ? 15 : [40, 60, 40]);
    if (step.a !== step.q.a) P.wrong[step.key] = (P.wrong[step.key] || 0) + 1;
    else if (P.wrong[step.key]) { P.wrong[step.key]--; if (!P.wrong[step.key]) delete P.wrong[step.key]; }
    save(); render(); return;
  }
  const t = e.target.closest("button[data-t]");
  if (t && step.res === undefined) {
    step.picked.push(+t.dataset.t);
    if (step.picked.length === step.s.ans.length) {
      step.res = step.picked.map(i => step.pool[i]).join("|") === step.s.ans.join("|");
      if (step.res) say(step.s.ans.join("")); buzz(step.res ? 15 : [40, 60, 40]);
    }
    render(); return;
  }
  if (e.target.closest("[data-act=undo]")) { step.picked.pop(); render(); return; }
  const s = e.target.closest("[data-say]"); if (s) say(s.dataset.say);
});
$("sc").addEventListener("keydown", e => { if (e.key === "Enter") { const t = e.target.closest("[data-say]"); if (t) say(t.dataset.say); } });
document.addEventListener("keydown", e => {
  if (e.target.closest("button,input")) return;
  if (e.key === "ArrowRight") goNext();
  if (e.key === "ArrowLeft") goPrev();
});

// ---------- version and update notice ----------
// Bump APP_VERSION and VERSION in sw.js together on every release.
const APP_VERSION = "v5 · 01.01.2027";
$("ver").textContent = "Sürüm: " + APP_VERSION;
$("vtag").textContent = APP_VERSION.split(" ")[0];
if ("serviceWorker" in navigator) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (had) $("upd").hidden = false; });
}
$("updb").addEventListener("click", () => location.reload());

// ---------- install (PWA) ----------
let deferred = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; $("inst").hidden = false; });
$("inst").addEventListener("click", async () => { if (!deferred) return; deferred.prompt(); try { await deferred.userChoice; } catch (e) {} deferred = null; $("inst").hidden = true; });
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));

// ---------- start ----------
const start = async () => {
  try {
    CUR = await (await fetch("data/curriculum.json")).json();
    await Promise.all(CUR.weeks.filter(x => x.file).map(async x => { WEEKS[x.n] = await (await fetch("data/" + x.file)).json(); }));
  } catch (e) { $("lt").textContent = "Dersler yüklenemedi. İnternet bağlantını kontrol et."; return; }
  renderMap();
  // open the first lesson that is not done yet
  for (const n of Object.keys(WEEKS).map(Number).sort((a, b) => a - b)) {
    const i = WEEKS[n].lessons.findIndex(l => !P.done.includes(l.id));
    if (i >= 0) { open(n, i); loadV(); return; }
  }
  open(Number(Object.keys(WEEKS)[0]), "review"); loadV();
};
start();
}
