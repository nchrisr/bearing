import { describe, expect, it } from 'vitest';
import { purchasing } from './purchasing-setup.js';

describe('SupplierPriceList', () => {
  it('finds a supplier\'s price for a SKU, and gives null when it does not sell it', () => {
    const { prices } = purchasing();
    expect(prices.find('acme', 'TEE')).toEqual({ supplierId: 'acme', sku: 'TEE', unitCostCents: 900, packSize: 10 });
    expect(prices.find('bolt', 'TEE')).toBeNull();
  });

  it('replaces a price that is set again', () => {
    const { prices } = purchasing();
    prices.set({ supplierId: 'acme', sku: 'TEE', unitCostCents: 950, packSize: 10 });
    expect(prices.find('acme', 'TEE')?.unitCostCents).toBe(950);
  });

  it('refuses a cost that is not whole cents above zero, and a pack size that is not a positive whole number', () => {
    const { prices } = purchasing();
    expect(() => prices.set({ supplierId: 'acme', sku: 'TEE', unitCostCents: 9.5, packSize: 10 })).toThrow(/whole cents/);
    expect(() => prices.set({ supplierId: 'acme', sku: 'TEE', unitCostCents: 0, packSize: 10 })).toThrow(/more than zero/);
    expect(() => prices.set({ supplierId: 'acme', sku: 'TEE', unitCostCents: 900, packSize: 0 })).toThrow(/pack size/);
  });

  it('picks the lowest unit cost among active suppliers', () => {
    const { prices, suppliers } = purchasing();
    expect(prices.cheapest('MUG', suppliers)?.supplierId).toBe('bolt');
    suppliers.deactivate('bolt');
    expect(prices.cheapest('MUG', suppliers)?.supplierId).toBe('acme');
    suppliers.deactivate('acme');
    expect(prices.cheapest('MUG', suppliers)).toBeNull();
  });

  it('gives a tie to the price added first', () => {
    const { prices, suppliers } = purchasing();
    prices.set({ supplierId: 'bolt', sku: 'TEE', unitCostCents: 900, packSize: 20 });
    expect(prices.cheapest('TEE', suppliers)?.supplierId).toBe('acme');
  });
});
