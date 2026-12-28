import { describe, expect, it } from 'vitest';
import { purchaseOrderCostCents } from '../src/purchase-orders.js';
import { ada, alice, sam } from './helpers.js';
import { now, purchasing, stored } from './purchasing-setup.js';

describe('PurchaseOrderStore.draft', () => {
  it('orders whole packs at today\'s unit cost', () => {
    const { store } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }, { sku: 'PEN', packs: 1 }], now);
    expect(order.status).toBe('draft');
    expect(order.lines).toEqual([
      { sku: 'MUG', quantity: 12, unitCostCents: 600, receivedQuantity: 0 },
      { sku: 'PEN', quantity: 50, unitCostCents: 40, receivedQuantity: 0 },
    ]);
    expect(purchaseOrderCostCents(order)).toBe(9200);
  });

  it('keeps its unit cost when the supplier\'s price changes later', () => {
    const { prices, store } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }], now);
    prices.set({ supplierId: 'acme', sku: 'MUG', unitCostCents: 700, packSize: 6 });
    expect(purchaseOrderCostCents(stored(store, order.id))).toBe(7200);
  });

  it('is for admins only', () => {
    const { store } = purchasing();
    expect(() => store.draft(sam, 'acme', [{ sku: 'MUG', packs: 1 }], now)).toThrow(/only an admin/);
    expect(() => store.draft(alice, 'acme', [{ sku: 'MUG', packs: 1 }], now)).toThrow(/only an admin/);
  });

  it('refuses an inactive supplier, a SKU it does not sell, and packs that are not a positive whole number', () => {
    const { store, suppliers } = purchasing();
    expect(() => store.draft(ada, 'bolt', [{ sku: 'TEE', packs: 1 }], now)).toThrow(/doesn't sell TEE/);
    expect(() => store.draft(ada, 'acme', [{ sku: 'MUG', packs: 0 }], now)).toThrow(/positive whole number/);
    expect(() => store.draft(ada, 'acme', [], now)).toThrow(/at least one item/);
    suppliers.deactivate('bolt');
    expect(() => store.draft(ada, 'bolt', [{ sku: 'MUG', packs: 1 }], now)).toThrow(/no active supplier/);
  });
});

describe('PurchaseOrderStore.send and cancel', () => {
  it('sends a draft, due after the supplier\'s lead time', () => {
    const { store } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }], now);
    const sent = store.send(ada, order.id, now);
    expect(sent.status).toBe('sent');
    expect(sent.sentAt).toEqual(now);
    expect(sent.expectedAt).toEqual(new Date('2026-12-13T09:00:00Z'));
    expect(() => store.send(ada, order.id, now)).toThrow(/can't be sent/);
  });

  it('will not send a draft to a supplier deactivated since', () => {
    const { store, suppliers } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }], now);
    suppliers.deactivate('acme');
    expect(() => store.send(ada, order.id, now)).toThrow(/no active supplier/);
    expect(stored(store, order.id).status).toBe('draft');
  });

  it('cancels a sent order, once', () => {
    const { store } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }], now);
    store.send(ada, order.id, now);
    const cancelled = store.cancel(ada, order.id, now);
    expect(cancelled.status).toBe('cancelled');
    expect(stored(store, order.id).status).toBe('cancelled');
    expect(() => store.cancel(ada, order.id, now)).toThrow(/can't be cancelled/);
    expect(() => store.cancel(sam, order.id, now)).toThrow(/no purchase order/);
  });

  it('shows purchase orders to staff and admins, never to customers', () => {
    const { store } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }], now);
    store.send(ada, order.id, now);
    expect(store.get(sam, order.id)?.id).toBe(order.id);
    expect(store.get(alice, order.id)).toBeNull();
    expect(store.open(sam)).toHaveLength(1);
    expect(store.open(alice)).toEqual([]);
  });

  it('gives out copies, so changing one changes nothing in the store', () => {
    const { store } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }], now);
    order.status = 'received';
    const line = order.lines[0];
    if (line !== undefined) {
      line.receivedQuantity = 12;
    }
    expect(stored(store, order.id).status).toBe('draft');
    expect(stored(store, order.id).lines[0]?.receivedQuantity).toBe(0);
  });

  it('writes each step to the audit log', () => {
    const { audit, store } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }], now);
    store.send(ada, order.id, now);
    expect(audit.entriesFor(order.id)).toEqual([
      { at: now, userId: 'u-ada', action: 'drafted', purchaseOrderId: order.id },
      { at: now, userId: 'u-ada', action: 'sent', purchaseOrderId: order.id },
    ]);
  });
});
