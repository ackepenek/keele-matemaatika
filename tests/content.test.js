// SPDX-License-Identifier: GPL-3.0-only
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const json = file => JSON.parse(read(file));
const curriculum = json("data/curriculum.json");
const nonempty = (value, label) => assert.ok(typeof value === "string" && value.trim(), label);
const strings = (list, label) => {
  assert.ok(Array.isArray(list) && list.length > 0, label);
  for (const value of list) nonempty(value, label);
};

test("curriculum and all published lessons have valid data", () => {
  assert.ok(Array.isArray(curriculum.months) && curriculum.months.length);
  assert.ok(Array.isArray(curriculum.weeks) && curriculum.weeks.length);
  const months = new Set(), weeks = new Set(), lessons = new Set();
  for (const m of curriculum.months) {
    assert.ok(Number.isInteger(m.n) && m.n > 0 && !months.has(m.n));
    months.add(m.n);
    nonempty(m.t, "month title");
    nonempty(m.lv, "month level");
  }
  for (const w of curriculum.weeks) {
    assert.ok(Number.isInteger(w.n) && w.n > 0 && !weeks.has(w.n));
    weeks.add(w.n);
    assert.ok(months.has(w.m), "week month exists");
    nonempty(w.t, "week title");
    if (w.file === null) continue;
    assert.match(w.file, /^w\d+\.json$/);
    const data = json("data/" + w.file);
    assert.equal(data.week, w.n);
    nonempty(data.title, "week title");
    assert.ok(Array.isArray(data.lessons) && data.lessons.length);
    for (const l of data.lessons) {
      assert.match(l.id, /^[a-zA-Z0-9_-]+$/);
      assert.ok(!lessons.has(l.id), "unique lesson ID: " + l.id);
      lessons.add(l.id);
      nonempty(l.t, "lesson title");
      nonempty(l.aha, "lesson summary");
      assert.ok(Array.isArray(l.sc) && l.sc.length);
      assert.ok(Array.isArray(l.q) && l.q.length);
      for (const s of l.sc) {
        nonempty(s.h, l.id + " scene heading");
        if (s.n !== undefined) nonempty(s.n, l.id + " scene note");
        switch (s.k) {
          case "txt": nonempty(s.big, "large text"); break;
          case "eq":
            assert.ok(Array.isArray(s.rows) && s.rows.length);
            for (const r of s.rows) { assert.equal(r.length, 4); strings(r, "equation row"); }
            break;
          case "ex":
            assert.ok(Array.isArray(s.ex) && s.ex.length);
            for (const r of s.ex) { assert.equal(r.length, 2); strings(r, "example pair"); }
            break;
          case "dir": assert.ok(["in", "on"].includes(s.mode), "diagram mode"); break;
          case "build": {
            strings(s.ans, "answer parts");
            strings(s.tiles, "available tiles");
            const rest = [...s.tiles];
            for (const part of s.ans) {
              const i = rest.indexOf(part);
              assert.ok(i >= 0, l.id + " missing answer tile: " + part);
              rest.splice(i, 1);
            }
            break;
          }
          default: assert.fail("unknown scene type: " + s.k);
        }
      }
      for (const q of l.q) {
        nonempty(q.q, "quiz question");
        strings(q.o, "quiz options");
        assert.ok(q.o.length >= 2 && new Set(q.o).size === q.o.length);
        assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length, "correct option index");
        nonempty(q.why, "answer explanation");
      }
    }
  }
  assert.ok(lessons.size > 0, "at least one published lesson");
});

test("manifest icons and offline files exist; app and cache versions match", () => {
  const manifest = json("manifest.webmanifest");
  const sw = read("sw.js");
  const app = read("js/app.js");
  const version = sw.match(/const VERSION = "km-(v\d+)"/)?.[1];
  assert.ok(version);
  assert.equal(app.match(/const APP_VERSION = "(v\d+)/)?.[1], version);
  const core = sw.match(/const CORE = \[([\s\S]*?)\];/)?.[1];
  assert.ok(core);
  const files = [...core.matchAll(/"([^"]+)"/g)].map(m => m[1]);
  for (const file of files) assert.ok(fs.existsSync(path.join(root, file)), file);
  for (const icon of manifest.icons) {
    assert.ok(files.includes(icon.src), "cached manifest icon: " + icon.src);
    const png = fs.readFileSync(path.join(root, icon.src));
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(icon.sizes, png.readUInt32BE(16) + "x" + png.readUInt32BE(20));
  }
  for (const week of curriculum.weeks.filter(w => w.file)) {
    assert.ok(files.includes("data/" + week.file), "cached lesson: " + week.file);
  }
  assert.ok(!read("index.html").includes("fonts.googleapis.com"));
});
