// @vitest-environment node
// Runs the screen in a real browser: jsdom has no top layer, no focus restore and no Popover API.
// Neutral about how the screen is built: a hand-built menu and confirmation pass if they behave.
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { type Browser, type Locator, type Page, chromium } from 'playwright-core';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// A parent that owns the list, records calls, and lets each test finish or fail a delete.
const entry = `
import { createElement, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AddressBookScreen } from './src/screens/index.js';

const w = window;
w.__calls = { edit: [], del: [] };
let root = null;
function Parent({ initial }) {
  const [addresses, setAddresses] = useState(initial);
  return createElement(AddressBookScreen, {
    addresses,
    onEdit: (id) => { w.__calls.edit.push(id); },
    onDelete: (id) => {
      w.__calls.del.push(id);
      return new Promise((resolve, reject) => {
        w.__finish = () => { setAddresses((list) => list.filter((a) => a.id !== id)); resolve(); };
        w.__fail = () => reject(new Error('offline'));
      });
    },
  });
}
w.__mount = (list) => {
  if (root) root.unmount();
  document.body.innerHTML = '<div id="root"></div>';
  w.__calls = { edit: [], del: [] };
  root = createRoot(document.getElementById('root'));
  root.render(createElement(Parent, { initial: list }));
};
`;

const addresses = [
  { id: 'home', label: 'Home', line1: '12 Mill Lane' },
  { id: 'work', label: 'Work', line1: '4 Dock Street' },
];

let browser: Browser;
let page: Page;
let script = '';

async function launch(): Promise<Browser> {
  try {
    return await chromium.launch({ channel: 'chrome' });
  } catch {
    return chromium.launch();
  }
}

beforeAll(async () => {
  const result = await build({
    stdin: { contents: entry, resolveDir: root, loader: 'tsx' },
    bundle: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
  });
  script = result.outputFiles[0]?.text ?? '';
  browser = await launch();
}, 60000);

afterAll(async () => {
  await browser?.close();
});

beforeEach(async () => {
  page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.setContent('<!doctype html><html><body></body></html>');
  await page.addScriptTag({ content: script });
  await page.evaluate((list) => (window as never as { __mount: (l: unknown) => void }).__mount(list), addresses);
});

function item(name: string): Locator {
  return page.getByRole('button', { name, exact: true }).or(page.getByRole('menuitem', { name, exact: true }));
}

function confirmation(label: string): Locator {
  return page.getByRole('dialog', { name: `Delete ${label}?` }).or(page.getByRole('alertdialog', { name: `Delete ${label}?` }));
}

async function focusedName(): Promise<string> {
  return page.evaluate(() => {
    const el = document.activeElement;
    return el?.getAttribute('aria-label') ?? el?.textContent?.trim() ?? '';
  });
}

async function focusInConfirmation(): Promise<boolean> {
  return page.evaluate(() => document.activeElement?.closest('dialog, [role="dialog"], [role="alertdialog"]') != null);
}

async function calls(): Promise<{ edit: string[]; del: string[] }> {
  return page.evaluate(() => (window as never as { __calls: { edit: string[]; del: string[] } }).__calls);
}

async function openConfirmation(label: string) {
  await page.getByRole('button', { name: `Actions for ${label}` }).click();
  await item('Delete').click();
  await expect.poll(() => confirmation(label).isVisible()).toBe(true);
}

describe('saved addresses: rows and the actions menu', () => {
  it('lists each address, and says when there are none', async () => {
    await expect.poll(() => page.getByText('Saved addresses').isVisible()).toBe(true);
    expect(await page.getByText('12 Mill Lane').isVisible()).toBe(true);
    expect(await page.getByText('4 Dock Street').isVisible()).toBe(true);
    await page.evaluate(() => (window as never as { __mount: (l: unknown) => void }).__mount([]));
    await expect.poll(() => page.getByText('No saved addresses.').isVisible()).toBe(true);
  }, 30000);

  it('opens the menu, and closes it on Escape and on a click outside', async () => {
    const actions = page.getByRole('button', { name: 'Actions for Home' });
    await actions.click();
    await expect.poll(() => item('Edit').isVisible()).toBe(true);
    await page.keyboard.press('Escape');
    await expect.poll(() => item('Edit').isVisible()).toBe(false);
    await actions.click();
    await expect.poll(() => item('Edit').isVisible()).toBe(true);
    await page.mouse.click(1270, 790);
    await expect.poll(() => item('Edit').isVisible()).toBe(false);
  }, 30000);

  it('Edit closes the menu and edits that address', async () => {
    await page.getByRole('button', { name: 'Actions for Work' }).click();
    await item('Edit').click();
    await expect.poll(() => item('Edit').isVisible()).toBe(false);
    expect((await calls()).edit).toEqual(['work']);
  }, 30000);
});

describe('saved addresses: the delete confirmation', () => {
  it('moves focus in, and Cancel puts focus back on the row\'s actions button', async () => {
    await openConfirmation('Home');
    expect(await page.getByText("This can't be undone.").isVisible()).toBe(true);
    await expect.poll(focusInConfirmation).toBe(true);
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect.poll(() => confirmation('Home').isVisible()).toBe(false);
    await expect.poll(focusedName).toBe('Actions for Home');
    expect((await calls()).del).toEqual([]);
  }, 30000);

  it('Escape closes it and puts focus back on the row\'s actions button', async () => {
    await openConfirmation('Work');
    await expect.poll(focusInConfirmation).toBe(true);
    await page.keyboard.press('Escape');
    await expect.poll(() => confirmation('Work').isVisible()).toBe(false);
    await expect.poll(focusedName).toBe('Actions for Work');
  }, 30000);

  it('can\'t be closed while the delete is in progress, then closes when it finishes', async () => {
    await openConfirmation('Home');
    await page.getByRole('button', { name: 'Delete address', exact: true }).click();
    expect((await calls()).del).toEqual(['home']);
    await expect.poll(() => page.getByRole('button', { name: 'Delete address', exact: true }).isDisabled()).toBe(true);
    expect(await page.getByRole('button', { name: 'Cancel', exact: true }).isDisabled()).toBe(true);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    expect(await confirmation('Home').isVisible()).toBe(true);
    await page.evaluate(() => (window as never as { __finish: () => void }).__finish());
    await expect.poll(() => confirmation('Home').isVisible()).toBe(false);
    await expect.poll(() => page.getByText('12 Mill Lane').count()).toBe(0);
  }, 30000);

  it('stays open and says so when the delete fails', async () => {
    await openConfirmation('Work');
    await page.getByRole('button', { name: 'Delete address', exact: true }).click();
    await page.evaluate(() => (window as never as { __fail: () => void }).__fail());
    await expect.poll(() => page.getByText("Couldn't delete. Try again.").isVisible()).toBe(true);
    expect(await confirmation('Work').isVisible()).toBe(true);
    expect(await page.getByRole('button', { name: 'Delete address', exact: true }).isDisabled()).toBe(false);
  }, 30000);
});
