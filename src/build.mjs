// joins page.html, style.css and the scripts into ../index.html
import {build} from 'esbuild';
import {readFileSync, writeFileSync} from 'node:fs';
const at = f => new URL(f, import.meta.url);
const out = await build({entryPoints: [at('ui.js').pathname], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false});
const js = out.outputFiles[0].text.replaceAll('</script', '<\\/script');
const html = readFileSync(at('page.html'), 'utf8')
  .replace('/*STYLE*/', () => readFileSync(at('style.css'), 'utf8'))
  .replace('/*SCRIPT*/\n', () => js);
writeFileSync(at('../index.html'), html);
console.log('index.html written,', html.length, 'characters');
