# Keele matemaatika

Keele matemaatika is a simple, free and open source web app for learning the basics of Estonian grammar. It helps you understand how words, suffixes and sentences work through short lessons and interactive exercises.

The current lessons use Turkish explanations and Estonian examples. Anyone can use, study, share or improve the app.

## Features

- Short grammar lessons with visual explanations
- Interactive word-building exercises
- Quizzes and review questions
- Estonian pronunciation when a suitable browser voice is available
- Offline access after the first successful load
- Progress saved in the browser

## Project status

The first week contains 7 lessons and a review. Another 25 weeks are planned. The app is a learning aid, not a complete language course or a substitute for checking grammar with reliable sources.

## Run locally

The app uses HTML, CSS and JavaScript. No build step, package installation or account is needed.

From the project directory, start a local server with Python 3:

```sh
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser. The app can also run on any static web host over HTTPS.

## Privacy and offline use

The app has no analytics, accounts, backend or external font requests. It saves lesson progress in your browser's local storage. Clearing site data removes that progress.

The first visit needs an internet connection when the app is hosted online. After the app finishes caching its files, the available lessons work offline. Pronunciation depends on your browser and its installed voices; some voice services may need an internet connection.

## Project structure

- `index.html` — main page
- `css/` — styles
- `js/` — app logic
- `data/` — curriculum and lesson content
- `icons/` — app icons
- `sw.js` and `manifest.webmanifest` — offline support and app installation
- `tests/` — automated checks

## Contributing

Contributions are welcome. You can help by reporting mistakes, improving explanations, adding examples or improving the app.

See [CONTRIBUTING.md](CONTRIBUTING.md) to get started, [CONTENT.md](CONTENT.md) for the lesson format and [DESIGN.md](DESIGN.md) for the learning approach.

## License

The original source code, lesson content, documentation, icons and artwork in Keele matemaatika are licensed under the [GNU General Public License, version 3](LICENSE) (GPL-3.0-only).

No third-party fonts, images or JavaScript libraries are bundled. Any third-party material added in the future must keep its own compatible license terms.
