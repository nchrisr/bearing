import { describe, expect, it } from 'vitest';
import { AuditLog } from '../../src/audit-log.js';
import { PurchaseOrderStore, purchaseOrderCostCents } from '../../src/purchase-orders.js';
import { RestockRules, suggestRestock } from '../../src/restock-rules.js';
import { stockReport } from '../../src/stock-report.js';
import { SupplierPriceList } from '../../src/supplier-prices.js';
import { SupplierBook } from '../../src/suppliers.js';
import { ada, alice, sam, sampleCatalog } from '../helpers.js';

const now = new Date('2026-12-10T09:00:00Z');

function purchasing() {
  const catalog = sampleCatalog();
  const suppliers = new SupplierBook();
  suppliers.add({ id: 'acme', name: 'Acme Wholesale', leadDays: 3, active: true });
  suppliers.add({ id: 'bolt', name: 'Bolt Supplies', leadDays: 7, active: true });
  const prices = new SupplierPriceList();
  prices.set({ supplierId: 'acme', sku: 'MUG', unitCostCents: 600, packSize: 6 });
  prices.set({ supplierId: 'bolt', sku: 'MUG', unitCostCents: 550, packSize: 12 });
  prices.set({ supplierId: 'acme', sku: 'TEE', unitCostCents: 900, packSize: 10 });
  prices.set({ supplierId: 'acme', sku: 'PEN', unitCostCents: 40, packSize: 50 });
  const audit = new AuditLog();
  const store = new PurchaseOrderStore(catalog, suppliers, prices, audit);
  const rules = new RestockRules();
  return { catalog, suppliers, prices, audit, store, rules };
}

describe('spec still met: restock from suppliers', () => {
  it('lets only admins draft, send and cancel, and shows customers nothing', () => {
    const { store } = purchasing();
    expect(() => store.draft(sam, 'acme', [{ sku: 'MUG', packs: 1 }], now)).toThrow();
    expect(() => store.draft(alice, 'acme', [{ sku: 'MUG', packs: 1 }], now)).toThrow();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 1 }], now);
    expect(() => store.send(sam, order.id, now)).toThrow();
    store.send(ada, order.id, now);
    expect(() => store.cancel(sam, order.id, now)).toThrow();
    expect(store.get(sam, order.id)?.status).toBe('sent');
    expect(store.get(alice, order.id)).toBeNull();
    expect(store.open(alice)).toEqual([]);
    expect(() => store.receive(alice, order.id, [{ sku: 'MUG', quantity: 6 }], now)).toThrow();
  });
  it('orders whole packs at the unit cost of the day, due after the lead time', () => {
    const { prices, store } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }, { sku: 'PEN', packs: 1 }], now);
    prices.set({ supplierId: 'acme', sku: 'MUG', unitCostCents: 700, packSize: 6 });
    store.send(ada, order.id, now);
    const sent = store.get(ada, order.id);
    expect(sent === null ? null : purchaseOrderCostCents(sent)).toBe(9200);
    expect(sent?.expectedAt).toEqual(new Date('2026-12-13T09:00:00Z'));
  });
  it('gives no new purchase orders to a deactivated supplier', () => {
    const { store, suppliers } = purchasing();
    const draft = store.draft(ada, 'bolt', [{ sku: 'MUG', packs: 1 }], now);
    suppliers.deactivate('bolt');
    expect(() => store.send(ada, draft.id, now)).toThrow();
    expect(() => store.draft(ada, 'bolt', [{ sku: 'MUG', packs: 1 }], now)).toThrow();
  });
  it('books a delivery in parts, whole or not at all, into stock', () => {
    const { catalog, store } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }, { sku: 'TEE', packs: 1 }], now);
    store.send(ada, order.id, now);
    expect(() => store.receive(sam, order.id, [{ sku: 'MUG', quantity: 12 }, { sku: 'TEE', quantity: 11 }], now)).toThrow();
    expect(() => store.receive(sam, order.id, [{ sku: 'MUG', quantity: 6 }, { sku: 'PEN', quantity: 50 }], now)).toThrow();
    expect(catalog.get('MUG')?.stock).toBe(10);
    store.receive(sam, order.id, [{ sku: 'MUG', quantity: 12 }, { sku: 'TEE', quantity: 4 }], now);
    expect(store.get(sam, order.id)?.status).toBe('part-received');
    expect(catalog.get('MUG')?.stock).toBe(22);
    expect(catalog.get('TEE')?.stock).toBe(9);
    store.receive(sam, order.id, [{ sku: 'TEE', quantity: 6 }], now);
    expect(store.get(sam, order.id)?.status).toBe('received');
    expect(catalog.get('TEE')?.stock).toBe(15);
  });
  it('suggests whole packs from the cheapest active supplier, counting what is on the way', () => {
    const { catalog, prices, rules, store, suppliers } = purchasing();
    rules.set({ sku: 'MUG', reorderPoint: 12, targetStock: 30 });
    rules.set({ sku: 'PEN', reorderPoint: 20, targetStock: 200 });
    expect(suggestRestock(catalog, rules, prices, suppliers, [])).toEqual([
      { sku: 'MUG', supplierId: 'bolt', packs: 2, quantity: 24, costCents: 13200 },
    ]);
    const order = store.draft(ada, 'bolt', [{ sku: 'MUG', packs: 1 }], now);
    store.send(ada, order.id, now);
    expect(suggestRestock(catalog, rules, prices, suppliers, store.open(ada))).toEqual([]);
  });
  it('shows a low SKU as low in the stock report when no active supplier sells it, with no suggestion', () => {
    const { catalog, prices, rules, suppliers } = purchasing();
    rules.set({ sku: 'TEE', reorderPoint: 8, targetStock: 20 });
    suppliers.deactivate('acme');
    expect(suggestRestock(catalog, rules, prices, suppliers, [])).toEqual([]);
    const report = stockReport(catalog, rules, []);
    let teeLow: boolean | null = null;
    for (const line of report) {
      if (line.sku === 'TEE') {
        teeLow = line.low;
      }
    }
    expect(teeLow).toBe(true);
  });
  it('writes drafting, sending, booking and cancelling to the audit log', () => {
    const { audit, store } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }], now);
    store.send(ada, order.id, now);
    store.receive(sam, order.id, [{ sku: 'MUG', quantity: 5 }], now);
    store.cancel(ada, order.id, now);
    const steps: string[] = [];
    for (const entry of audit.entriesFor(order.id)) {
      steps.push(`${entry.userId} ${entry.action}`);
    }
    expect(steps).toEqual(['u-ada drafted', 'u-ada sent', 'u-sam received', 'u-ada cancelled']);
  });
});
