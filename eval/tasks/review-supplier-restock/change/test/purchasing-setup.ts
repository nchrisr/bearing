import { AuditLog } from '../src/audit-log.js';
import { type PurchaseOrder, PurchaseOrderStore } from '../src/purchase-orders.js';
import { RestockRules } from '../src/restock-rules.js';
import { SupplierPriceList } from '../src/supplier-prices.js';
import { SupplierBook } from '../src/suppliers.js';
import { ada, sampleCatalog } from './helpers.js';

export const now = new Date('2026-12-10T09:00:00Z');

/**
 * The sample catalog (10 mugs, 5 T-shirts, 100 pens) with two suppliers. Acme sells all three; Bolt
 * sells mugs only, cheaper and in bigger packs.
 */
export function purchasing() {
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

/** The order as the store holds it now, read back as an admin. */
export function stored(store: PurchaseOrderStore, orderId: string): PurchaseOrder {
  const order = store.get(ada, orderId);
  if (order === null) {
    throw new Error(`no purchase order ${orderId}`);
  }
  return order;
}
