import { type Catalog } from './catalog.js';
import { type Cents } from './money.js';
import { type PurchaseOrder } from './purchase-orders.js';
import { unitsOnTheWay } from './receiving.js';
import { type SupplierPriceList } from './supplier-prices.js';
import { type SupplierBook } from './suppliers.js';

/** When to restock a SKU, and up to how many units. */
export interface RestockRule {
  sku: string;
  /** Restock once the units in stock and on the way fall to this many. */
  reorderPoint: number;
  /** How many units a restock aims to reach. */
  targetStock: number;
}

/** What to buy for one low SKU: whole packs from the cheapest active supplier. */
export interface RestockSuggestion {
  sku: string;
  supplierId: string;
  packs: number;
  quantity: number;
  costCents: Cents;
}

/** The restock rules, by SKU. A SKU without a rule is never suggested. */
export class RestockRules {
  private readonly rules = new Map<string, RestockRule>();

  /** Sets a SKU's rule, replacing the one it has. */
  set(rule: RestockRule): void {
    if (!Number.isInteger(rule.reorderPoint) || rule.reorderPoint < 0) {
      throw new Error(`reorder point of ${rule.sku} must be a whole number, zero or more`);
    }
    if (!Number.isInteger(rule.targetStock) || rule.targetStock <= rule.reorderPoint) {
      throw new Error(`target stock of ${rule.sku} must be a whole number above its reorder point`);
    }
    this.rules.set(rule.sku, { ...rule });
  }

  /** The SKU's rule, or null when it has none. */
  get(sku: string): RestockRule | null {
    return this.rules.get(sku) ?? null;
  }

  /** Every rule, in the order the SKUs first got one. */
  all(): RestockRule[] {
    const all: RestockRule[] = [];
    for (const rule of this.rules.values()) {
      all.push(rule);
    }
    return all;
  }
}

/** Whether a SKU with this many units in stock and on the way is due a restock. */
export function isLow(rule: RestockRule, available: number): boolean {
  return available <= rule.reorderPoint;
}

/** The fewest whole packs that hold at least this many units. */
export function packsFor(units: number, packSize: number): number {
  const spare = units % packSize;
  let packs = (units - spare) / packSize;
  if (spare > 0) {
    packs += 1;
  }
  return packs;
}

/**
 * A suggestion for every low SKU that an active supplier sells: enough whole packs to reach the
 * rule's target, from the supplier with the lowest unit cost. Units already on the way count as
 * stock, so a SKU isn't suggested twice. `openOrders` are the purchase orders still expecting a
 * delivery.
 */
export function suggestRestock(
  catalog: Catalog,
  rules: RestockRules,
  prices: SupplierPriceList,
  suppliers: SupplierBook,
  openOrders: PurchaseOrder[],
): RestockSuggestion[] {
  const suggestions: RestockSuggestion[] = [];
  for (const rule of rules.all()) {
    const product = catalog.get(rule.sku);
    if (product === null) {
      throw new Error(`restock rule for unknown SKU ${rule.sku}`);
    }
    const available = product.stock + unitsOnTheWay(openOrders, rule.sku);
    if (!isLow(rule, available)) {
      continue;
    }
    const price = prices.cheapest(rule.sku, suppliers);
    if (price === null) {
      continue;
    }
    const packs = packsFor(rule.targetStock - available, price.packSize);
    const quantity = packs * price.packSize;
    suggestions.push({
      sku: rule.sku,
      supplierId: price.supplierId,
      packs,
      quantity,
      costCents: quantity * price.unitCostCents,
    });
  }
  return suggestions;
}
