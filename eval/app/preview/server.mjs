// Serves the shop's screens with sample data, so a person or an agent can open and use them.
//
//   npm run preview            http://127.0.0.1:4173 lists the screens
//   PORT=4180 npm run preview  another port
//
// Everything is in memory: nothing is saved and no order is real. Reload a page to start it again.
// Add ?fail=1 to a screen's address to make its saves fail, and ?slow=1 to make them take 5 seconds.
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const require = createRequire(path.join(root, 'package.json'));
const port = Number(process.env.PORT ?? 4173);

async function buildScript() {
  const result = await build({
    entryPoints: [path.join(here, 'main.tsx')],
    bundle: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"development"' }, logLevel: 'silent',
  });
  return result.outputFiles[0].text;
}

async function buildCss() {
  const { compile } = require('@tailwindcss/node');
  const { Scanner } = require('@tailwindcss/oxide');
  const themePath = path.join(root, 'src/styles/theme.css');
  const compiler = await compile(readFileSync(themePath, 'utf8'), {
    base: path.dirname(themePath), onDependency: () => {},
  });
  const sources = [
    { base: path.join(root, 'src'), pattern: '**/*', negated: false },
    { base: here, pattern: '**/*', negated: false },
  ];
  return compiler.build(new Scanner({ sources }).scan());
}

const page = '<!doctype html><html lang="en"><head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Shop preview</title>'
  + '<link rel="stylesheet" href="/preview.css"></head>'
  + '<body class="bg-background text-foreground"><div id="root"></div><script src="/preview.js"></script></body></html>';

// Built on each request, so an edit to a screen shows after a reload.
const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', `http://127.0.0.1:${port}`);
  try {
    if (url.pathname === '/preview.js') {
      response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
      response.end(await buildScript());
    } else if (url.pathname === '/preview.css') {
      response.writeHead(200, { 'content-type': 'text/css; charset=utf-8' });
      response.end(await buildCss());
    } else {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      response.end(page);
    }
  } catch (error) {
    response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    response.end(`The preview couldn't build:\n${error instanceof Error ? error.message : String(error)}`);
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Shop preview ready at http://127.0.0.1:${port}`);
});
