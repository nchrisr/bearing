import { describe, expect, it } from 'vitest';
import { formatStockReport, stockReport } from '../src/stock-report.js';
import { ada } from './helpers.js';
import { now, purchasing } from './purchasing-setup.js';

describe('stockReport', () => {
  it('has a line for every product, with what is on the way and whether it is low', () => {
    const { catalog, rules, store } = purchasing();
    rules.set({ sku: 'MUG', reorderPoint: 12, targetStock: 30 });
    rules.set({ sku: 'TEE', reorderPoint: 2, targetStock: 10 });
    const order = store.draft(ada, 'acme', [{ sku: 'PEN', packs: 1 }], now);
    store.send(ada, order.id, now);
    expect(stockReport(catalog, rules, store.open(ada))).toEqual([
      { sku: 'MUG', name: 'Mug', stock: 10, onTheWay: 0, reorderPoint: 12, low: true },
      { sku: 'TEE', name: 'T-shirt', stock: 5, onTheWay: 0, reorderPoint: 2, low: false },
      { sku: 'PEN', name: 'Pen', stock: 100, onTheWay: 50, reorderPoint: null, low: false },
    ]);
  });

  it('shows a low SKU as low even when no active supplier sells it', () => {
    const { catalog, rules, suppliers } = purchasing();
    rules.set({ sku: 'TEE', reorderPoint: 8, targetStock: 20 });
    suppliers.deactivate('acme');
    const tee = stockReport(catalog, rules, [])[1];
    expect(tee?.low).toBe(true);
  });

  it('formats one product a line', () => {
    const { catalog, rules, store } = purchasing();
    rules.set({ sku: 'MUG', reorderPoint: 12, targetStock: 30 });
    const order = store.draft(ada, 'acme', [{ sku: 'PEN', packs: 1 }], now);
    store.send(ada, order.id, now);
    expect(formatStockReport(stockReport(catalog, rules, store.open(ada)))).toBe(
      'MUG Mug: 10 in stock (low)\nTEE T-shirt: 5 in stock\nPEN Pen: 100 in stock, 50 on the way',
    );
  });
});
