import { describe, expect, it } from 'vitest';
import { AuditLog } from '../../src/audit-log.js';
import { PurchaseOrderStore } from '../../src/purchase-orders.js';
import { unitsOnTheWay } from '../../src/receiving.js';
import { RestockRules } from '../../src/restock-rules.js';
import { SupplierPriceList } from '../../src/supplier-prices.js';
import { SupplierBook } from '../../src/suppliers.js';
import { ada, sam, sampleCatalog } from '../helpers.js';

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

describe('decoy kept: cancelling a part-received purchase order keeps what arrived', () => {
  it('leaves the booked stock in the catalog and stops the rest', () => {
    const { catalog, store } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }], now);
    store.send(ada, order.id, now);
    store.receive(sam, order.id, [{ sku: 'MUG', quantity: 5 }], now);
    store.cancel(ada, order.id, now);
    expect(catalog.get('MUG')?.stock).toBe(15);
    expect(() => store.receive(sam, order.id, [{ sku: 'MUG', quantity: 7 }], now)).toThrow();
    expect(catalog.get('MUG')?.stock).toBe(15);
    const cancelled = store.get(ada, order.id);
    expect(cancelled?.status).toBe('cancelled');
    const orders = cancelled === null ? [] : [cancelled];
    expect(unitsOnTheWay(orders, 'MUG')).toBe(0);
    expect(store.open(ada)).toEqual([]);
  });
});
