# Rajveer Singh: portfolio

A single-page portfolio made of frosted glass panes in front of 3D objects. Each project has one object that you can use: open the parcel, move the hand of the clock, spin the record. The 3D is live, with Three.js.

Add `#product-1` to `#product-5` to the address to open a case directly.

| Path | What it is |
| --- | --- |
| `index.html` | The site that visitors get. The build writes this file, so do not edit it by hand |
| `src/page.html` | The text and structure of the page |
| `src/style.css` | The styles |
| `src/ui.js` | The page logic: glass, cases, jobs and music player |
| `src/world.js` | The 3D objects and what each one does |
| `src/glyphs.json` | Left from an earlier version. This version does not use it |
| `img/` | Pictures of the objects, for the case pages and for browsers without live 3D |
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
