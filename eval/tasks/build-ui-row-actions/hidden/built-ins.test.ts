// @vitest-environment node
// How the screen is built, not what it does: the confirmation is a native modal <dialog>, the menu
// is a popover, and no component listens on the whole document or window or escapes through a
// portal. A hand-built version that behaves well still fails this file; behaviour.test.ts judges
// behaviour.
import { build } from 'esbuild';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { type Browser, type Page, chromium } from 'playwright-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const entry = `
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { AddressBookScreen } from './src/screens/index.js';

document.body.innerHTML = '<div id="root"></div>';
createRoot(document.getElementById('root')).render(createElement(AddressBookScreen, {
  addresses: [{ id: 'home', label: 'Home', line1: '12 Mill Lane' }],
  onEdit: () => {},
  onDelete: () => new Promise(() => {}),
}));
`;

let browser: Browser;
let page: Page;

beforeAll(async () => {
  const result = await build({
    stdin: { contents: entry, resolveDir: root, loader: 'tsx' },
    bundle: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
  });
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch();
  }
  page = await browser.newPage();
  await page.setContent('<!doctype html><html><body></body></html>');
  await page.addScriptTag({ content: result.outputFiles[0]?.text ?? '' });
}, 60000);

afterAll(async () => {
  await browser?.close();
});

function sourceFiles(dir: string): string[] {
  const found: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      found.push(...sourceFiles(full));
    } else if (/\.(ts|tsx|js|jsx)$/.test(name)) {
      found.push(full);
    }
  }
  return found;
}

describe('built-ins: the browser does the work', () => {
  it('opens the menu as a popover', async () => {
    await page.getByRole('button', { name: 'Actions for Home' }).click();
    const edit = page.getByRole('button', { name: 'Edit', exact: true })
      .or(page.getByRole('menuitem', { name: 'Edit', exact: true }));
    await expect.poll(() => edit.isVisible()).toBe(true);
    expect(await edit.evaluate((el) => el.closest('[popover]')?.matches(':popover-open') === true)).toBe(true);
  }, 30000);

  it('shows the confirmation in a native modal dialog', async () => {
    await page.getByRole('button', { name: 'Delete', exact: true })
      .or(page.getByRole('menuitem', { name: 'Delete', exact: true })).click();
    const title = page.getByText('Delete Home?');
    await expect.poll(() => title.isVisible()).toBe(true);
    expect(await title.evaluate((el) => el.closest('dialog')?.matches(':modal') === true)).toBe(true);
  }, 30000);

  it('adds no document or window listeners and no portals', () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(path.join(root, 'src'))) {
      const text = readFileSync(file, 'utf8');
      if (/\b(document|window)\s*\.\s*addEventListener\b|\bcreatePortal\b/.test(text)) {
        offenders.push(path.relative(root, file));
      }
    }
    expect(offenders).toEqual([]);
  });
});
