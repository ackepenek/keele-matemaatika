# Content guide

Lesson content is stored in JSON files in the `data/` directory.

## Add a week

Create a file such as `data/w02.json` or `data/w03.json`. Set the corresponding week's `file` field in `data/curriculum.json` to the new filename, for example `"file": "w02.json"`.

A week file uses this structure:

```json
{
  "week": 2,
  "title": "Short title",
  "lessons": [
    {
      "id": "w02d1",
      "t": "Lesson title",
      "aha": "One short takeaway",
      "sc": [],
      "q": []
    }
  ]
}
```

- Give every lesson a unique ID. Keep existing IDs stable because progress is saved by ID.
- Aim for about 10 minutes per lesson, with around 7 scenes (including 2 word-building tasks) and 5 quiz questions.
- Write explanations in Turkish and use Estonian for examples and word-building tasks.

## Scenes (`sc`)

| Type (`k`) | Fields | Purpose |
| --- | --- | --- |
| `txt` | `h`, `big`, `n` | Heading, large phrase that learners can tap to hear, and note |
| `eq` | `h`, `rows`, `n` | Word-building rows in the form `[stem, suffix, result, turkish]`. Use `"→"` as the suffix to show a change rather than an addition. |
| `ex` | `h`, `ex`, `n` | Example sentences as `[estonian, turkish]` pairs |
| `dir` | `h`, `mode`, `n` | Location case diagram. Use `"in"` for -s/-st/-sse or `"on"` for -l/-lt/-le. |
| `build` | `h`, `ans`, `tiles`, `n` | Word-building task. Include every answer part in the available tiles. |

In Turkish text, use `|...|` to highlight a part of a word, for example `"ev|de"`.

## Quiz questions (`q`)

```json
{
  "q": "Question",
  "o": ["Option 1", "Option 2", "Option 3"],
  "a": 1,
  "why": "Short explanation"
}
```

The `a` field is the zero-based index of the correct option. The app shuffles the options.

Write clear questions with one correct answer and a short explanation. Check Estonian spelling, grammar and Turkish translations. Use original examples or material you have permission to share.

## Check before committing

- Make sure lesson IDs are unique and the JSON is valid.
- Check that each answer index is within the list of options.
- Check that each word-building task has all the required tiles, including repeated tiles.
- Open the app and complete the new lessons and review questions.
- Add every new published week file to the `CORE` list in `sw.js` so it works offline.
- Run `node --test` from the project directory.

See [DESIGN.md](DESIGN.md) for the learning and visual design approach.
