# New Generation Tutoring School: student exercises

A Khmer website where students read Math lessons, then do exercises that are marked right away.
Scores are saved in the school's Google Sheet through a Google Apps Script web app.

- The website is the files in this folder (served by GitHub Pages).
- `apps-script/Code.gs` is the code for the Google Sheet. See `SETUP.md`.
- Answer keys live only in the Google Sheet, never in this repository.
- Put the Apps Script web app link (ending in /exec) in `config.js`.
- `answers.js` puts a typed answer in the form the marking reads (`x^²`, `f′(x) = 2x`, `+6`, `3 cm`) and tells students what is wrong.
- To accept several correct answers, write them in the `answer` column of the Questions tab with ` | ` between them. The first one is shown to students.
