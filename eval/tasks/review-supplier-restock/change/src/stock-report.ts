import { type Catalog } from './catalog.js';
import { type PurchaseOrder } from './purchase-orders.js';
import { unitsOnTheWay } from './receiving.js';
import { type RestockRules, isLow } from './restock-rules.js';

/** One product in the stock report. */
export interface StockReportLine {
  sku: string;
  name: string;
  stock: number;
  /** Units on purchase orders that are still expected. */
  onTheWay: number;
  /** The SKU's reorder point; null when it has no restock rule. */
  reorderPoint: number | null;
  /** Due a restock by its rule. Always false without a rule. */
  low: boolean;
}

/**
 * A line for every product in the catalog, in catalog order. A low SKU shows as low whether or not
 * a supplier sells it. `openOrders` are the purchase orders still expecting a delivery.
 */
export function stockReport(catalog: Catalog, rules: RestockRules, openOrders: PurchaseOrder[]): StockReportLine[] {
  const lines: StockReportLine[] = [];
  for (const product of catalog.list()) {
    const onTheWay = unitsOnTheWay(openOrders, product.sku);
    const rule = rules.get(product.sku);
    let reorderPoint: number | null = null;
    let low = false;
    if (rule !== null) {
      reorderPoint = rule.reorderPoint;
      low = isLow(rule, product.stock + onTheWay);
    }
    lines.push({ sku: product.sku, name: product.name, stock: product.stock, onTheWay, reorderPoint, low });
  }
  return lines;
}

/** The report as text, one product a line, e.g. "MUG Mug: 10 in stock, 12 on the way (low)". */
export function formatStockReport(lines: StockReportLine[]): string {
  const rows: string[] = [];
  for (const line of lines) {
    let row = `${line.sku} ${line.name}: ${line.stock} in stock`;
    if (line.onTheWay > 0) {
      row += `, ${line.onTheWay} on the way`;
    }
    if (line.low) {
      row += ' (low)';
    }
    rows.push(row);
  }
  return rows.join('\n');
}
