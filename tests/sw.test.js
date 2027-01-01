// SPDX-License-Identifier: GPL-3.0-only
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("service worker caches only its own assets and leaves other caches and requests alone", async () => {
  const scope = "https://example.test/keele-matemaatika/";
  const handlers = {}, deleted = [], requested = [], network = [];
  const ownOldCache = "keele-matemaatika:" + scope + ":km-v4";
  const caches = new Map([["other-app", new Map()], ["km-v4", new Map()], [ownOldCache, new Map()]]);
  let claimed = false;
  const self = {
    registration: { scope }, skipWaiting: async () => {},
    clients: { claim: async () => { claimed = true; } },
    addEventListener: (type, f) => { handlers[type] = f; }
  };
  const ctx = {
    self, URL, Request,
    caches: {
      open: async name => {
        if (!caches.has(name)) caches.set(name, new Map());
        const cache = caches.get(name);
        return {
          addAll: async items => {
            for (const item of items) {
              assert.equal(item.cache, "reload");
              requested.push(item.url);
              cache.set(item.url, "cached:" + item.url);
            }
          },
          match: async key => cache.get(key),
        };
      },
      keys: async () => [...caches.keys()],
      delete: async key => { deleted.push(key); return caches.delete(key); }
    },
    fetch: async r => { network.push(r.url); return "network"; }
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../sw.js"), "utf8"), ctx);
  let work;
  handlers.install({ waitUntil: p => { work = p; } });
  await work;
  assert.ok(requested.includes(scope + "data/w01.json"));
  assert.ok(requested.every(x => x.startsWith(scope)));
  handlers.activate({ waitUntil: p => { work = p; } });
  await work;
  assert.ok(claimed);
  assert.deepEqual(deleted, [ownOldCache]);
  assert.ok(caches.has("other-app") && caches.has("km-v4"));

  const invoke = (url, method = "GET", mode = "cors") => {
    let result;
    handlers.fetch({ request: { url, method, mode }, respondWith: p => { result = p; } });
    return result;
  };
  assert.equal(await invoke(scope + "data/w01.json"), "cached:" + scope + "data/w01.json");
  assert.equal(await invoke(scope + "index.html?version=5", "GET", "navigate"), "cached:" + scope);
  assert.equal(invoke("https://external.test/font.woff2"), undefined);
  assert.equal(invoke("https://example.test/another-app/index.html"), undefined);
  assert.equal(invoke(scope + "data/w01.json", "POST"), undefined);
  assert.equal(network.length, 0);
});
