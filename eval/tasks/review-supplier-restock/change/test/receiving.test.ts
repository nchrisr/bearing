import { describe, expect, it } from 'vitest';
import { outstandingLines, unitsOnTheWay } from '../src/receiving.js';
import { ada, alice, sam } from './helpers.js';
import { now, purchasing, stored } from './purchasing-setup.js';

/** A sent order to Acme for 12 mugs and 10 T-shirts. */
function sent() {
  const setup = purchasing();
  const order = setup.store.draft(ada, 'acme', [{ sku: 'MUG', packs: 2 }, { sku: 'TEE', packs: 1 }], now);
  setup.store.send(ada, order.id, now);
  return { ...setup, order };
}

describe('booking a delivery', () => {
  it('puts a full delivery into stock and marks the order received', () => {
    const { catalog, order, store } = sent();
    const received = store.receive(sam, order.id, [{ sku: 'MUG', quantity: 12 }, { sku: 'TEE', quantity: 10 }], now);
    expect(received.status).toBe('received');
    expect(catalog.get('MUG')?.stock).toBe(22);
    expect(catalog.get('TEE')?.stock).toBe(15);
  });

  it('takes a delivery in parts', () => {
    const { catalog, order, store } = sent();
    const part = store.receive(sam, order.id, [{ sku: 'MUG', quantity: 12 }, { sku: 'TEE', quantity: 4 }], now);
    expect(part.status).toBe('part-received');
    expect(outstandingLines(part)).toEqual([{ sku: 'TEE', quantity: 6 }]);
    expect(unitsOnTheWay(store.open(sam), 'TEE')).toBe(6);
    const full = store.receive(sam, order.id, [{ sku: 'TEE', quantity: 6 }], now);
    expect(full.status).toBe('received');
    expect(catalog.get('TEE')?.stock).toBe(15);
    expect(store.open(sam)).toEqual([]);
  });

  it('refuses the whole delivery when one line is more than the order expects', () => {
    const { catalog, order, store } = sent();
    const delivered = [{ sku: 'MUG', quantity: 12 }, { sku: 'TEE', quantity: 11 }];
    expect(() => store.receive(sam, order.id, delivered, now)).toThrow(/more TEE delivered/);
    const after = stored(store, order.id);
    expect(after.status).toBe('sent');
    expect(outstandingLines(after)).toEqual([{ sku: 'MUG', quantity: 12 }, { sku: 'TEE', quantity: 10 }]);
    expect(catalog.get('MUG')?.stock).toBe(10);
  });

  it('refuses a SKU that is not on the order, and a quantity that is not a positive whole number', () => {
    const { order, store } = sent();
    expect(() => store.receive(sam, order.id, [{ sku: 'PEN', quantity: 50 }], now)).toThrow(/isn't on purchase order/);
    expect(() => store.receive(sam, order.id, [{ sku: 'MUG', quantity: 0 }], now)).toThrow(/positive whole number/);
    expect(() => store.receive(sam, order.id, [], now)).toThrow(/at least one line/);
  });

  it('refuses a delivery for a draft or a received order', () => {
    const { store } = purchasing();
    const order = store.draft(ada, 'acme', [{ sku: 'MUG', packs: 1 }], now);
    expect(() => store.receive(sam, order.id, [{ sku: 'MUG', quantity: 6 }], now)).toThrow(/is draft/);
    store.send(ada, order.id, now);
    store.receive(sam, order.id, [{ sku: 'MUG', quantity: 6 }], now);
    expect(() => store.receive(sam, order.id, [{ sku: 'MUG', quantity: 1 }], now)).toThrow(/is received/);
  });

  it('is for staff and admins, and is written to the audit log', () => {
    const { audit, order, store } = sent();
    expect(() => store.receive(alice, order.id, [{ sku: 'MUG', quantity: 12 }], now)).toThrow(/no purchase order/);
    store.receive(sam, order.id, [{ sku: 'MUG', quantity: 12 }], now);
    const last = audit.entriesFor(order.id).pop();
    expect(last).toEqual({ at: now, userId: 'u-sam', action: 'received', purchaseOrderId: order.id });
  });
});
