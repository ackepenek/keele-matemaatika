// SPDX-License-Identifier: GPL-3.0-only
// Exercise the app logic without a browser or external dependencies.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const curriculum = JSON.parse(read("data/curriculum.json"));
const week = JSON.parse(read("data/w01.json"));
const unescape = s => s.replace(/&(?:amp|lt|gt|quot|#39);/g, x => ({
  "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'"
})[x]);

async function app(saved = "{}") {
  const elements = new Map(), storage = new Map([["km2", saved]]);
  const element = id => {
    if (!elements.has(id)) elements.set(id, {
      innerHTML: "", textContent: "", disabled: false, hidden: false,
      events: {}, style: { setProperty() {} }, classList: { add() {}, remove() {} },
      setAttribute() {}, querySelector() { return null; },
      addEventListener(type, cb) { this.events[type] = cb; }
    });
    return elements.get(id);
  };
  element("vMap").hidden = true;
  const context = {
    document: { getElementById: element, addEventListener() {} },
    window: { addEventListener() {} }, navigator: {},
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    fetch: async file => ({ json: async () => JSON.parse(read(file)) }),
  };
  vm.runInNewContext(read("js/app.js"), context);
  await new Promise(resolve => setImmediate(resolve));
  return {
    el: element, progress: () => JSON.parse(storage.get("km2")),
    click(id, selector, data) {
      const t = { dataset: data || {}, closest: s => s === selector ? t : null };
      element(id).events.click({ target: t });
    },
    key(id, selector, data, key) {
      const t = { dataset: data || {}, closest: s => s === selector ? t : null };
      let prevented = false;
      element(id).events.keydown({ target: t, key, preventDefault() { prevented = true; } });
      return prevented;
    }
  };
}

test("all seven lessons, review, correct and incorrect answers, navigation and progress", async () => {
  const a = await app();
  assert.match(a.el("lt").textContent, /1\. hafta, 1\. gün/);
  assert.ok(a.el("prev").disabled);
  a.click("mapb");
  assert.equal(a.el("vLesson").hidden, true);
  assert.ok(a.key("months", "[data-w]", { w: "1" }, "Enter"));
  assert.equal(a.el("vLesson").hidden, false);

  const questions = new Map(week.lessons.flatMap(l => l.q.map(q => [q.q, q])));
  const builds = new Map(week.lessons.flatMap(l => l.sc.filter(s => s.k === "build").map(s => [s.h, s])));
  const counts = { end: 0, build: 0, quiz: 0, wrongBuild: 0, wrongQuiz: 0 };
  for (let day = 0; day <= week.lessons.length; day++) {
    a.click("days", "button", { d: day === week.lessons.length ? "review" : String(day) });
    let completed = false;
    const maxSteps = day === week.lessons.length ? 18 : week.lessons[day].sc.length + week.lessons[day].q.length + 4;
    for (let i = 0; i < maxSteps; i++) {
      const html = a.el("sc").innerHTML;
      const title = unescape(html.match(/<h3>(.*?)<\/h3>/)[1]);
      if (title.startsWith("Bitti:")) {
        completed = true;
        counts.end++;
        break;
      }
      if (html.includes('class="opts"')) {
        const q = questions.get(title);
        assert.ok(q, title);
        assert.ok(a.el("next").disabled);
        const wrong = counts.wrongQuiz === 0;
        const opt = wrong ? (q.a + 1) % q.o.length : q.a;
        a.click("sc", "button[data-o]", { o: String(opt) });
        assert.match(a.el("sc").innerHTML, /class="why"/);
        assert.match(a.el("sc").innerHTML, new RegExp('data-o="' + q.a + '" class="y"'));
        counts.quiz++;
        counts.wrongQuiz += Number(wrong);
      } else if (html.includes('class="pool"')) {
        const b = builds.get(title);
        assert.ok(b, title);
        assert.ok(a.el("next").disabled);
        const wrong = counts.wrongBuild === 0;
        const choices = wrong ? [...b.ans].reverse() : b.ans;
        for (const tile of choices) {
          const options = [...a.el("sc").innerHTML.matchAll(/<button class="tile" data-t="(\d+)"\s*([^>]*)>(.*?)<\/button>/g)];
          const opt = options.find(m => !m[2].includes("disabled") && unescape(m[3]) === tile);
          assert.ok(opt, title + ": " + tile);
          a.click("sc", "button[data-t]", { t: opt[1] });
        }
        assert.match(a.el("sc").innerHTML, new RegExp('class="slot ' + (wrong ? "n" : "y") + '"'));
        counts.build++;
        counts.wrongBuild += Number(wrong);
      }
      assert.equal(a.el("next").disabled, false);
      a.click("next");
    }
    assert.ok(completed, "lesson or review completed");
  }
  const nBuild = week.lessons.reduce((n, l) => n + l.sc.filter(s => s.k === "build").length, 0);
  let nQuestions = 0, warmup = 0;
  for (const l of week.lessons) {
    warmup += Math.min(3, nQuestions);
    nQuestions += l.q.length;
  }
  assert.equal(counts.end, week.lessons.length + 1);
  assert.equal(counts.build, nBuild + Math.min(5, nBuild));
  assert.equal(counts.quiz, nQuestions + warmup + Math.min(12, nQuestions));
  assert.equal(a.progress().done.length, week.lessons.length);
  const reopened = await app(JSON.stringify(a.progress()));
  const next = curriculum.weeks.find(w => w.n > week.week && w.file);
  if (next) assert.ok(reopened.el("lt").textContent.startsWith(next.n + ". hafta, 1. gün"));
  else assert.match(reopened.el("lt").textContent, /tekrar günü/);
});

test("bad stored progress does not stop loading the first lesson", async () => {
  for (const value of ["not json", "null", '{"done":null,"wrong":[]}']) {
    const a = await app(value);
    assert.match(a.el("lt").textContent, /1\. hafta, 1\. gün/);
  }
});
