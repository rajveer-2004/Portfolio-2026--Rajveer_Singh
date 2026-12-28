// joins page.html, style.css, the fonts and the scripts into ../index.html
import {build} from 'esbuild';
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const at = f => new URL(f, import.meta.url);
const out = await build({entryPoints: [fileURLToPath(at('ui.js'))], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false});
const js = out.outputFiles[0].text.replaceAll('</script', '<\\/script');
const css = readFileSync(at('style.css'), 'utf8').replace(/\/\*FONT ([a-z-]+)\*\//g, (_, n) => readFileSync(at(n + '.woff2')).toString('base64'));
const html = readFileSync(at('page.html'), 'utf8').replace('/*STYLE*/', () => css).replace('/*SCRIPT*/\n', () => js);
writeFileSync(at('../index.html'), html);
console.log('index.html written,', html.length, 'characters');
