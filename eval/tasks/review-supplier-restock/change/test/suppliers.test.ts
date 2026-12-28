import { describe, expect, it } from 'vitest';
import { SupplierBook } from '../src/suppliers.js';

function book(): SupplierBook {
  const suppliers = new SupplierBook();
  suppliers.add({ id: 'acme', name: 'Acme Wholesale', leadDays: 3, active: true });
  return suppliers;
}

describe('SupplierBook', () => {
  it('finds a supplier by id, and gives null for an unknown one', () => {
    const suppliers = book();
    expect(suppliers.get('acme')?.name).toBe('Acme Wholesale');
    expect(suppliers.get('nobody')).toBeNull();
  });

  it('refuses a duplicate id and a lead time that is not whole days', () => {
    const suppliers = book();
    expect(() => suppliers.add({ id: 'acme', name: 'Again', leadDays: 1, active: true })).toThrow(/duplicate/);
    expect(() => suppliers.add({ id: 'slow', name: 'Slow', leadDays: 1.5, active: true })).toThrow(/whole days/);
    expect(() => suppliers.add({ id: 'back', name: 'Back', leadDays: -1, active: true })).toThrow(/whole days/);
  });

  it('deactivates a supplier', () => {
    const suppliers = book();
    expect(suppliers.isActive('acme')).toBe(true);
    suppliers.deactivate('acme');
    expect(suppliers.isActive('acme')).toBe(false);
    expect(suppliers.isActive('nobody')).toBe(false);
    expect(() => suppliers.deactivate('nobody')).toThrow(/unknown supplier/);
  });
});
