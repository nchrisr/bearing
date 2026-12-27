import { describe, expect, it } from 'vitest';
import { packsFor, suggestRestock } from '../src/restock-rules.js';
import { ada } from './helpers.js';
import { now, purchasing } from './purchasing-setup.js';

describe('RestockRules', () => {
  it('refuses a target that is not above the reorder point', () => {
    const { rules } = purchasing();
    expect(() => rules.set({ sku: 'MUG', reorderPoint: 12, targetStock: 12 })).toThrow(/above its reorder point/);
    expect(() => rules.set({ sku: 'MUG', reorderPoint: -1, targetStock: 12 })).toThrow(/zero or more/);
  });
});

describe('packsFor', () => {
  it('rounds up to whole packs', () => {
    expect(packsFor(20, 6)).toBe(4);
    expect(packsFor(24, 6)).toBe(4);
    expect(packsFor(1, 6)).toBe(1);
  });
});

describe('suggestRestock', () => {
  it('suggests whole packs from the cheapest supplier for a low SKU', () => {
    const { catalog, prices, rules, suppliers } = purchasing();
    rules.set({ sku: 'MUG', reorderPoint: 12, targetStock: 30 });
    expect(suggestRestock(catalog, rules, prices, suppliers, [])).toEqual([
      { sku: 'MUG', supplierId: 'bolt', packs: 2, quantity: 24, costCents: 13200 },
    ]);
  });

  it('leaves out a SKU with plenty in stock', () => {
    const { catalog, prices, rules, suppliers } = purchasing();
    rules.set({ sku: 'TEE', reorderPoint: 2, targetStock: 10 });
    expect(suggestRestock(catalog, rules, prices, suppliers, [])).toEqual([]);
  });

  it('counts units on the way as stock', () => {
    const { catalog, prices, rules, store, suppliers } = purchasing();
    rules.set({ sku: 'MUG', reorderPoint: 12, targetStock: 30 });
    const order = store.draft(ada, 'bolt', [{ sku: 'MUG', packs: 1 }], now);
    expect(suggestRestock(catalog, rules, prices, suppliers, store.open(ada))).toHaveLength(1);
    store.send(ada, order.id, now);
    expect(suggestRestock(catalog, rules, prices, suppliers, store.open(ada))).toEqual([]);
  });

  it('falls back to the next supplier when the cheapest is inactive, and to nothing when none is left', () => {
    const { catalog, prices, rules, suppliers } = purchasing();
    rules.set({ sku: 'MUG', reorderPoint: 12, targetStock: 30 });
    suppliers.deactivate('bolt');
    expect(suggestRestock(catalog, rules, prices, suppliers, [])).toEqual([
      { sku: 'MUG', supplierId: 'acme', packs: 4, quantity: 24, costCents: 14400 },
    ]);
    suppliers.deactivate('acme');
    expect(suggestRestock(catalog, rules, prices, suppliers, [])).toEqual([]);
  });

  it('throws for a rule whose SKU is not in the catalog', () => {
    const { catalog, prices, rules, suppliers } = purchasing();
    rules.set({ sku: 'HAT', reorderPoint: 1, targetStock: 5 });
    expect(() => suggestRestock(catalog, rules, prices, suppliers, [])).toThrow(/unknown SKU HAT/);
  });
});
