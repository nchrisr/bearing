import { type PurchaseOrder, type PurchaseOrderLine } from './purchase-orders.js';

/** Units of one SKU, as they arrived in a delivery or are still to arrive. */
export interface DeliveryLine {
  sku: string;
  quantity: number;
}

function findLine(order: PurchaseOrder, sku: string): PurchaseOrderLine | null {
  for (const line of order.lines) {
    if (line.sku === sku) {
      return line;
    }
  }
  return null;
}

/**
 * Throws unless the order can take this delivery: it's sent or part-received, and every delivered
 * line is on the order, a positive whole number, and no more than is still to arrive. Checked before
 * anything changes, so a delivery is booked in whole or not at all.
 */
export function checkDelivery(order: PurchaseOrder, delivered: DeliveryLine[]): void {
  if (order.status !== 'sent' && order.status !== 'part-received') {
    throw new Error(`purchase order ${order.id} is ${order.status} and can't take a delivery`);
  }
  if (delivered.length === 0) {
    throw new Error('a delivery needs at least one line');
  }
  const seen = new Set<string>();
  for (const line of delivered) {
    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      throw new Error(`delivered quantity of ${line.sku} must be a positive whole number, got ${line.quantity}`);
    }
    if (seen.has(line.sku)) {
      throw new Error(`${line.sku} is in the delivery twice`);
    }
    seen.add(line.sku);
    const ordered = findLine(order, line.sku);
    if (ordered === null) {
      throw new Error(`${line.sku} isn't on purchase order ${order.id}`);
    }
    if (ordered.receivedQuantity + line.quantity > ordered.quantity) {
      throw new Error(`more ${line.sku} delivered than purchase order ${order.id} still expects`);
    }
  }
}

/** Adds a checked delivery to the order's lines, then moves it to part-received or received. */
export function applyDelivery(order: PurchaseOrder, delivered: DeliveryLine[]): void {
  for (const line of delivered) {
    const ordered = findLine(order, line.sku);
    if (ordered === null) {
      throw new Error(`${line.sku} isn't on purchase order ${order.id}`);
    }
    ordered.receivedQuantity += line.quantity;
  }
  if (outstandingLines(order).length === 0) {
    order.status = 'received';
  } else {
    order.status = 'part-received';
  }
}

/** What the order still expects: each line's ordered units that haven't been booked in. */
export function outstandingLines(order: PurchaseOrder): DeliveryLine[] {
  const outstanding: DeliveryLine[] = [];
  for (const line of order.lines) {
    const left = line.quantity - line.receivedQuantity;
    if (left > 0) {
      outstanding.push({ sku: line.sku, quantity: left });
    }
  }
  return outstanding;
}

/**
 * Units of a SKU on the way: ordered and not yet booked in, on orders that are sent or
 * part-received. A draft hasn't been ordered yet, and a cancelled order's missing units aren't coming.
 */
export function unitsOnTheWay(orders: PurchaseOrder[], sku: string): number {
  let units = 0;
  for (const order of orders) {
    if (order.status !== 'sent' && order.status !== 'part-received') {
      continue;
    }
    for (const line of outstandingLines(order)) {
      if (line.sku === sku) {
        units += line.quantity;
      }
    }
  }
  return units;
}
