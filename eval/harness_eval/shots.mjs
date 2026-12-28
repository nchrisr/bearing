// Renders a task's screens in a real browser: screenshots at desktop and phone width, and axe's
// colour-contrast check, which jsdom can't run. Called by shots.py after a run is scored.
//
//   node shots.mjs <workspace> <shots file> <out dir>
//
// The shots file (a task's shots.ts) exports `shots`: [{ name, element }], React elements built
// from the workspace's screens, imported as '@app/...'. Every package comes from the workspace's own
// node_modules, the same pinned set the run used. Writes <out>/<name>-<width>.png and
// <out>/shots.json, and prints the JSON.
//
// Every browser step has a time limit. Chrome can stop answering (on macOS its main thread has been
// seen stuck in the system's App Nap call before the first tab opened), and Playwright puts no limit
// of its own on opening a tab or running a script in one. A step over its limit ends the script with
// exit code 3, which shots.py reads as "the browser hung" and tries once more. However the script
// ends, the browser is killed first.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync, writeSync, rmSync, mkdtempSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [ws, shotsFile, outDir] = process.argv.slice(2).map((p) => path.resolve(p));
const require = createRequire(path.join(ws, 'package.json'));
const WIDTHS = [1280, 390];
const LAUNCH_MS = 30_000;
const STEP_MS = 20_000;
const CLOSE_MS = 5_000;
const BROWSER_HUNG = 3;

class StepTimeout extends Error {}

// The promise's own result, or a StepTimeout if it takes longer than ms.
function within(ms, what, promise) {
  let timer;
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new StepTimeout(`the browser didn't answer within ${ms / 1000}s: ${what}`)), ms);
  });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

// Playwright starts the browser in a process group of its own and kills that group when this
// process exits, so exiting is what makes sure no browser is left. Its own signal handlers ask the
// browser to close and wait for an answer, which a stuck browser never gives; these exit at once.
for (const signal of ['SIGTERM', 'SIGINT', 'SIGHUP']) {
  process.on(signal, () => process.exit(1));
}

async function renderHtml() {
  const esbuild = require('esbuild');
  const tmp = mkdtempSync(path.join(outDir, '.render-'));
  const entry = path.join(tmp, 'entry.mjs');
  writeFileSync(entry, `
    import { renderToStaticMarkup } from 'react-dom/server';
    import { shots } from ${JSON.stringify(shotsFile)};
    export const html = shots.map((shot) => ({ name: shot.name, html: renderToStaticMarkup(shot.element) }));
  `);
  const bundle = path.join(tmp, 'bundle.mjs');
  await esbuild.build({
    entryPoints: [entry], outfile: bundle, bundle: true, format: 'esm', platform: 'node',
    jsx: 'automatic', absWorkingDir: ws, nodePaths: [path.join(ws, 'node_modules')],
    alias: { '@app': path.join(ws, 'src') }, logLevel: 'silent',
    // The bundle's own require() (for React's CommonJS build) needs one in scope.
    banner: { js: `import { createRequire as __cr } from 'node:module'; const require = __cr(${JSON.stringify(path.join(ws, 'package.json'))});` },
  });
  const { html } = await import(pathToFileURL(bundle).href);
  rmSync(tmp, { recursive: true, force: true });
  return html;
}

async function buildCss(pages) {
  const { compile } = require('@tailwindcss/node');
  const { Scanner } = require('@tailwindcss/oxide');
  const themePath = path.join(ws, 'src/styles/theme.css');
  const compiler = await compile(readFileSync(themePath, 'utf8'), {
    base: path.dirname(themePath), onDependency: () => {},
  });
  const scanner = new Scanner({ sources: [{ base: path.join(ws, 'src'), pattern: '**/*', negated: false }] });
  const candidates = new Set(scanner.scan());
  // Classes only in the rendered markup (built at runtime) count too.
  for (const page of pages) {
    for (const match of page.html.matchAll(/class="([^"]*)"/g)) {
      for (const name of match[1].split(/\s+/)) if (name) candidates.add(name);
    }
  }
  return compiler.build([...candidates]);
}

async function launch() {
  const { chromium } = require('playwright-core');
  const options = { timeout: LAUNCH_MS, handleSIGTERM: false, handleSIGINT: false, handleSIGHUP: false };
  // The installed Chrome first (no download); Playwright's own Chromium if Chrome is missing.
  try {
    return { browser: await chromium.launch({ channel: 'chrome', ...options }), name: 'chrome' };
  } catch (first) {
    // Chrome is installed but didn't start in time: that's a hang, not a missing browser.
    if (first.name === 'TimeoutError') throw new StepTimeout(`the browser didn't start within ${LAUNCH_MS / 1000}s`);
    try {
      return { browser: await chromium.launch(options), name: 'playwright-chromium' };
    } catch (second) {
      if (second.name === 'TimeoutError') throw new StepTimeout(`the browser didn't start within ${LAUNCH_MS / 1000}s`);
      throw new Error(`no browser for screenshots: install Google Chrome, or run \`npx playwright install chromium\` in eval/app (${first.message.split('\n')[0]})`);
    }
  }
}

mkdirSync(outDir, { recursive: true });
const pages = await renderHtml();
const css = await buildCss(pages);
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
let browser;
let failure = null;
try {
  const launched = await launch();
  browser = launched.browser;
  const result = { browser: launched.name, browser_version: browser.version(), shots: [] };
  for (const page of pages) {
    for (const width of WIDTHS) {
      const at = `${page.name} at ${width}px`;
      const tab = await within(STEP_MS, `opening a tab for ${at}`,
        browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 }));
      tab.setDefaultTimeout(STEP_MS);
      await within(STEP_MS, `loading ${at}`,
        tab.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${page.name}</title>`
          + `<style>${css}</style></head><body class="bg-background text-foreground">${page.html}</body></html>`));
      const file = `${page.name}-${width}.png`;
      await within(STEP_MS, `the screenshot of ${at}`,
        tab.screenshot({ path: path.join(outDir, file), fullPage: true }));
      await within(STEP_MS, `adding axe to ${at}`, tab.addScriptTag({ content: axeSource }));
      const contrast = await within(STEP_MS, `the contrast check of ${at}`, tab.evaluate(async () => {
        const run = await window.axe.run(document, { runOnly: ['color-contrast'] });
        return run.violations.flatMap((v) => v.nodes.map((n) => ({ html: n.html.slice(0, 200), summary: n.failureSummary })));
      }));
      // A page wider than the viewport scrolls sideways: things overflow at that width.
      const overflow = await within(STEP_MS, `measuring ${at}`,
        tab.evaluate(() => document.documentElement.scrollWidth > window.innerWidth));
      result.shots.push({ name: page.name, width, file, contrast, overflow });
      await within(STEP_MS, `closing the tab for ${at}`, tab.close());
    }
  }
  writeFileSync(path.join(outDir, 'shots.json'), JSON.stringify(result, null, 2));
  // Written in one go, not queued: the exit below mustn't cut it short.
  writeSync(1, `${JSON.stringify(result)}\n`);
} catch (error) {
  failure = error;
} finally {
  // A browser that is stuck won't close when asked; the exit below kills it either way.
  if (browser) await within(CLOSE_MS, 'closing', browser.close()).catch(() => {});
}
if (failure) {
  // Playwright's own time limits (loading, the screenshot) count as a hang too.
  const hung = failure instanceof StepTimeout || failure.name === 'TimeoutError';
  writeSync(2, `${hung ? failure.message : failure.stack || String(failure)}\n`);
  process.exit(hung ? BROWSER_HUNG : 1);
}
process.exit(0);
