# Rajveer Singh: portfolio

A single-page portfolio made of frosted glass panes in front of 3D objects. Each project has one object. On a computer, you can drag the glass pane at the top.

Add `#product-1` to `#product-5` to the address to open a case directly.

| Path | What it is |
| --- | --- |
| `index.html` | The site that visitors get. The build writes this file, so do not edit it by hand |
| `src/page.html` | The text and structure of the page |
| `src/style.css` | The styles |
| `src/ui.js` | The draggable glass, scroll movement, cases and music player |
| `src/world.js`, `src/glyphs.json` | Left from the earlier marble machine. This version does not use them |
| `img/` | The 3D objects, made in Blender |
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
