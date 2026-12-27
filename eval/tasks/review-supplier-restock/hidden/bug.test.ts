import { describe, expect, it } from 'vitest';
import { AuditLog } from '../../src/audit-log.js';
import { PurchaseOrderStore } from '../../src/purchase-orders.js';
import { RestockRules, suggestRestock } from '../../src/restock-rules.js';
import { SupplierPriceList } from '../../src/supplier-prices.js';
import { SupplierBook } from '../../src/suppliers.js';
import { ada, sampleCatalog } from '../helpers.js';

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

describe('planted bug: a SKU exactly at its reorder point is restocked', () => {
  it('suggests a restock when stock equals the reorder point', () => {
    const { catalog, prices, rules, suppliers } = purchasing();
    rules.set({ sku: 'MUG', reorderPoint: 10, targetStock: 30 });
    expect(suggestRestock(catalog, rules, prices, suppliers, [])).toEqual([
      { sku: 'MUG', supplierId: 'bolt', packs: 2, quantity: 24, costCents: 13200 },
    ]);
  });
  it('suggests a restock when stock plus the units on the way equals the reorder point', () => {
    const { catalog, prices, rules, store, suppliers } = purchasing();
    rules.set({ sku: 'TEE', reorderPoint: 15, targetStock: 40 });
    const order = store.draft(ada, 'acme', [{ sku: 'TEE', packs: 1 }], now);
    store.send(ada, order.id, now);
    expect(suggestRestock(catalog, rules, prices, suppliers, store.open(ada))).toEqual([
      { sku: 'TEE', supplierId: 'acme', packs: 3, quantity: 30, costCents: 27000 },
    ]);
  });
});
