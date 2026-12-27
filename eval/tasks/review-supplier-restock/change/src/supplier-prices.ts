import { type Cents, assertCents } from './money.js';
import { type SupplierBook } from './suppliers.js';

/** What a supplier charges for a SKU. Suppliers sell whole packs only. */
export interface SupplierPrice {
  supplierId: string;
  sku: string;
  /** What one unit costs the shop. */
  unitCostCents: Cents;
  /** Units in a pack. */
  packSize: number;
}

/** Each supplier's price for each SKU it sells. */
export class SupplierPriceList {
  private readonly prices: SupplierPrice[] = [];

  /** Adds a supplier's price for a SKU, or replaces the one it has, keeping its place in the list. */
  set(price: SupplierPrice): void {
    assertCents(price.unitCostCents, `unit cost of ${price.sku} from ${price.supplierId}`);
    if (price.unitCostCents <= 0) {
      throw new Error(`unit cost of ${price.sku} from ${price.supplierId} must be more than zero`);
    }
    if (!Number.isInteger(price.packSize) || price.packSize <= 0) {
      throw new Error(`pack size of ${price.sku} from ${price.supplierId} must be a positive whole number`);
    }
    for (let i = 0; i < this.prices.length; i += 1) {
      const existing = this.prices[i];
      if (existing !== undefined && existing.supplierId === price.supplierId && existing.sku === price.sku) {
        this.prices[i] = { ...price };
        return;
      }
    }
    this.prices.push({ ...price });
  }

  /** The supplier's price for a SKU, or null when it doesn't sell it. */
  find(supplierId: string, sku: string): SupplierPrice | null {
    for (const price of this.prices) {
      if (price.supplierId === supplierId && price.sku === sku) {
        return price;
      }
    }
    return null;
  }

  /**
   * The lowest unit cost for a SKU among active suppliers, or null when none of them sells it. On a
   * tie, the price added first wins.
   */
  cheapest(sku: string, suppliers: SupplierBook): SupplierPrice | null {
    let best: SupplierPrice | null = null;
    for (const price of this.prices) {
      if (price.sku !== sku || !suppliers.isActive(price.supplierId)) {
        continue;
      }
      if (best === null || price.unitCostCents < best.unitCostCents) {
        best = price;
      }
    }
    return best;
  }
}
