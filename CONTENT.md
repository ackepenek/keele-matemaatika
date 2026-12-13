# Content format

One file per week: `data/w02.json`, `data/w03.json`, ...
Then set `"file": "w02.json"` for that week in `data/curriculum.json`.

## Week file

```json
{
  "week": 2,
  "title": "Short title",
  "lessons": [ { "id": "w02d1", "t": "Lesson title", "aha": "One sentence", "sc": [], "q": [] } ]
}
```

- `id` must be unique and must never change: progress is saved by id.
- A 10-minute lesson: about 7 scenes (2 of them `build`) and 5 questions.
- UI text is Turkish. Estonian is in tiles and examples.

## Scene types (`sc`)

| k | Fields | What it shows |
|---|---|---|
| `txt` | `h`, `big`, `n` | headline, one big phrase (tap to hear), note |
| `eq` | `h`, `rows`, `n` | rows of `[stem, suffix, result, turkish]`; suffix `"→"` shows a change arrow, no plus |
| `ex` | `h`, `ex`, `n` | example sentences `[estonian, turkish]` |
| `dir` | `h`, `mode`, `n` | case diagram, `mode` is `"in"` (-s/-st/-sse) or `"on"` (-l/-lt/-le) |
| `build` | `h`, `ans`, `tiles`, `n` | user taps tiles in order; `ans` must be inside `tiles` |

In Turkish text, `|...|` marks the part to highlight: `"ev|de"`.

## Questions (`q`)

```json
{ "q": "Question", "o": ["option 1", "option 2", "option 3"], "a": 1, "why": "Short reason" }
```

`a` is the index of the right option. Options are shuffled in the app.

## Check before commit

```sh
node -e 'const w=require("./data/w02.json");for(const l of w.lessons){for(const q of l.q)if(q.a>=q.o.length)console.log("bad",l.id);for(const s of l.sc.filter(x=>x.k==="build"))for(const a of s.ans)if(!s.tiles.includes(a))console.log("tile",l.id,a)}'
```
