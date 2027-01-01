# Keele matemaatika

Keele matemaatika is a simple web app for learning Estonian grammar. It helps learners understand how words, suffixes and sentences work through short lessons and interactive exercises.

The current lessons use Turkish explanations and Estonian examples. The goal is to make the basics of Estonian easier to understand.

## Features

- Short grammar lessons with visual explanations
- Interactive word-building exercises
- Quizzes and review questions
- Estonian pronunciation when a suitable browser voice is available
- Offline access after the first visit
- Progress saved in the browser

## Project status

The first week contains 7 lessons. Another 25 weeks are planned, covering topics from beginner to more advanced grammar.

## Run locally

The app uses HTML, CSS and JavaScript. No build step is needed.

From the project directory, start a local server:

```sh
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser.

## Deployment

The app can be hosted on any static web hosting service. For Cloudflare Pages, use the repository root as the output directory with no build command.

## Project structure

- `index.html` — main page
- `css/` — styles
- `js/` — app logic
- `data/` — curriculum and lesson content
- `icons/` — app icons
- `sw.js` and `manifest.webmanifest` — offline support and app installation

## Contributing

Contributions are welcome. You can help by reporting mistakes, improving explanations, adding examples or improving the app.

See [CONTENT.md](CONTENT.md) for the lesson format. When releasing updates, bump the cache version in `sw.js` and include new lesson files in the offline cache.

## License

The original source code, lesson content, documentation, icons and artwork in Keele matemaatika are licensed under the [GNU General Public License, version 3](LICENSE) (GPL-3.0-only).

Any third-party material remains subject to its own license terms.
