# Rajveer Singh: portfolio

A single-page portfolio that opens as the worst website on the internet. Press the yellow button to fix it. Each fix shows a real project, and the junk falls with real physics (Matter.js).

Add `#clean` to the address to open the fixed version.

| Path | What it is |
| --- | --- |
| `index.html` | The site that visitors get. The build writes this file, so do not edit it by hand |
| `src/page.html` | The text and structure of the page |
| `src/style.css` | The styles |
| `src/ui.js` | The broken parts, the fixes, falling junk, music player and case studies |
| `src/world.js`, `src/glyphs.json` | Left from the earlier marble machine. This version does not use them |
| `resume.pdf` | The resume that the Resume buttons download |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Site icons |
| `og-image.png` | The preview picture for shared links |
| `audio/` | Songs for the player. Timed lyrics are in `audio/lyrics/` |
| `vercel.json` | Vercel settings: serve this folder as it is |

## Change something

Edit the files in `src/`, then build the page again:

```
cd src
npm install
npm run build
```

## Run it on your computer

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Lyrics do not load if you open the file directly.

## Change the music

Put the file in `audio/`, edit the `TRACKS` list in `src/ui.js`, and build again.
