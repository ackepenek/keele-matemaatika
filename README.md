# Keele matemaatika (Estoncanın matematiği)

A small PWA that teaches the *system* of Estonian grammar to Turkish speakers.
10 minutes a day, 26 weeks, A1 to B2. Only grammar and word building, no vocabulary drills.

Each lesson has:
- a warm-up: 3 questions from older lessons (wrong answers come back more often),
- animated scenes: suffix tiles snap onto word stems, case diagrams, example sentences,
- "build it" tasks: tap the pieces to build a word,
- a 5-question quiz and the "aha" of the day.

Every week also has a review day.

Estonian audio uses the browser's speech voice (`et-EE`). Edge and most Android phones have one; many Chrome desktop installs do not.

## Run locally

No build step. Any static server works:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to Cloudflare Pages

Option A, from GitHub:
1. Cloudflare dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git.
2. Pick this repo.
3. Framework preset: `None`. Build command: empty. Build output directory: `/`.
4. Deploy. Every push to `main` deploys again.

Option B, from your machine:

```sh
npx wrangler pages deploy . --project-name keele-matemaatika
```

`_headers` makes sure `sw.js` and `data/*` are not cached too long by the CDN.

## Release checklist

- Bump `VERSION` in `sw.js`, or users keep the old cached files.
- Add new week files to the `CORE` list in `sw.js` if they must work offline on first install.

## Add a new week

See [CONTENT.md](CONTENT.md).

## Project layout

```
index.html            page shell
css/app.css           styles (light and dark)
js/app.js             app logic, progress in localStorage (key "km2")
data/curriculum.json  26-week map; "file" is null until the week is written
data/wNN.json         lessons of one week
sw.js                 service worker (offline cache)
manifest.webmanifest  PWA manifest
icons/                app icons
```
