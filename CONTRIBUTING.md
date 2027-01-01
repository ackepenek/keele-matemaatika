# Contributing

Thank you for helping improve Keele matemaatika.

## Ways to help

- Report mistakes in Estonian examples or Turkish explanations.
- Improve lessons, quizzes, accessibility or the app.
- Help with support for other languages.

Open an issue for a bug or a suggested change. Include the lesson, the problem and a proposed correction if possible. Avoid sharing personal information.

## Make a change

1. Fork the repository and create a branch.
2. Run the app locally as explained in the README.
3. Make a small, focused change.
4. Run the checks with Node.js 20 or newer:

   ```sh
   node --check js/app.js
   node --check sw.js
   node --test
   ```

5. Test the changed lessons in a browser and open a pull request.

For content changes, read [CONTENT.md](CONTENT.md). Use original examples or material you have the right to share. Check grammar, translations and word origins with reliable sources.

When preparing a release, update both app and service worker versions and add any new offline lesson files to the service worker cache list.

## License

By submitting original contributions, you agree to license them under the GNU GPL version 3 (GPL-3.0-only). Do not submit material you cannot license or redistribute. Keep any required third-party notices and explain their source.
