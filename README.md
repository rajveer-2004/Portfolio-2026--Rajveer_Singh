# Rajveer Singh: portfolio

A single-page portfolio in plain HTML, CSS and JavaScript. There is no build step.

| Path | What it is |
| --- | --- |
| `index.html` | The whole site: markup, styles and scripts |
| `resume.pdf` | The resume that the Resume buttons download |
| `og-image.png` | The preview picture for shared links |
| `audio/` | Songs for the player. Timed lyrics are in `audio/lyrics/` |
| `vercel.json` | Vercel settings: serve this folder as it is |

## Run it on your computer

```
python3 -m http.server 8000
```

Then open http://localhost:8000. The page uses root paths, so do not open the file directly.

## Change the music

Put the file in `audio/` and add a line to `TRACKS` in `index.html`.
