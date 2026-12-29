# Rajveer Singh: portfolio

A single-page portfolio made of a crowd. About 1,000 tiny people walk on one canvas and form a picture for each project. Move the cursor through them, click a person, or press the button on each screen. It uses no libraries on the page.

Each case study is a row of short steps. The crowd forms a new picture for each step, and "Read the details" opens the full text.

Add `#product-1` to `#product-5` to the address to open a case directly.

| Path | What it is |
| --- | --- |
| `index.html` | The site that visitors get. The build writes this file, so do not edit it by hand |
| `src/page.html` | All of the text. `<template id="s-…">` holds the steps of a case study, and `<template id="t-…">` holds its full text. In a step, `data-f` names the picture in `src/stories.js` |
| `src/style.css` | The styles |
| `src/crowd.js` | The people: how they look, walk, jump and find their places |
| `src/scenes.js` | The picture and the behaviour of each screen |
| `src/stories.js` | The pictures of the case studies |
| `src/shows.js` | The moving picture and the backdrop of each song |
| `src/themes.js` | The six colour sets, and the colours of each song |
| `src/glass.js` | The liquid glass. The edge bends in Chromium browsers; other browsers show plain glass |
| `src/ui.js` | Scrolling, stories, the colour menu and the music player |
| `src/anek-latin.woff2` | The font for titles, numbers and the letters that the people form |
| `src/hanken-grotesk.woff2` | The font for buttons and small text |
| `src/world.js`, `src/glyphs.json`, `img/` | Left from earlier versions. This version does not use them |
| `resume.pdf` | The resume that the Resume link downloads |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Site icons |
| `og-image.png` | The preview picture for shared links |
| `audio/` | Songs for the player. `audio/lyrics/` has the words (`.lrc`) that the crowd spells, and `times.json` with the start and end of each word in seconds |
| `vercel.json` | Vercel settings: serve this folder as it is |

## Change something

Edit the files in `src/`, then build the page again:

```
cd src
npm install
npm run build
```

Both fonts use the SIL Open Font License.

## Run it on your computer

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Change the music

Put the file in `audio/`, edit the `TRACKS` list in `src/ui.js`, and build again. To make the crowd spell the words, add an `.lrc` file with line times and set `lrc` for that song. The song also needs an entry in `SONGS` in `src/themes.js`. If `times.json` has no entry for the song, the page uses the line times. If you change the words of an `.lrc` file, the number of lines and words must stay the same. If not, remove the entry of that song from `times.json`. Some words become a picture or a movement, such as "star" or "falling". The lists `PIC` and `ACT` in `src/ui.js` set these words, and `PX` in `src/scenes.js` has the pictures.
