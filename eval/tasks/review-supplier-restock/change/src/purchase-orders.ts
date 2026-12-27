import { canHandleStock, canManagePurchasing } from './access.js';
import { type AuditAction, type AuditLog } from './audit-log.js';
import { type Catalog } from './catalog.js';
import { type Cents } from './money.js';
import { type DeliveryLine, applyDelivery, checkDelivery } from './receiving.js';
import { type SupplierPriceList } from './supplier-prices.js';
import { type SupplierBook } from './suppliers.js';
import { type User } from './users.js';

/**
 * Where a purchase order is. (Nothing to do with a customer's order or its fulfilment stage.)
 * - draft: written, not yet with the supplier.
 * - sent: with the supplier; nothing has arrived.
 * - part-received: some of it has arrived. received: all of it has.
 * - cancelled: stopped. What had already arrived stays in stock.
 * Received and cancelled are final.
 */
export type PurchaseOrderStatus = 'draft' | 'sent' | 'part-received' | 'received' | 'cancelled';

export interface PurchaseOrderLine {
  sku: string;
  /** Units ordered: whole packs. */
  quantity: number;
  /** The supplier's unit cost on the day the order was drafted. */
  unitCostCents: Cents;
  /** Units booked into stock so far. */
  receivedQuantity: number;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  lines: PurchaseOrderLine[];
  status: PurchaseOrderStatus;
  /** When it went to the supplier; null while it's a draft. */
  sentAt: Date | null;
  /** When the delivery is due, from the supplier's lead time; null until it's sent. */
  expectedAt: Date | null;
}

/** What to buy: a SKU and how many of the supplier's packs. */
export interface PurchaseItem {
  sku: string;
  packs: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** What the whole order costs the shop, at the unit costs it was drafted with. */
export function purchaseOrderCostCents(order: PurchaseOrder): Cents {
  let costCents = 0;
  for (const line of order.lines) {
    costCents += line.quantity * line.unitCostCents;
  }
  return costCents;
}

/** A copy that shares nothing with the stored order, so a caller can't change the original. */
function copyOrder(order: PurchaseOrder): PurchaseOrder {
  const lines: PurchaseOrderLine[] = [];
  for (const line of order.lines) {
    lines.push({ ...line });
  }
  let sentAt: Date | null = null;
  if (order.sentAt !== null) {
    sentAt = new Date(order.sentAt);
  }
  let expectedAt: Date | null = null;
  if (order.expectedAt !== null) {
    expectedAt = new Date(order.expectedAt);
  }
  return { ...order, lines, sentAt, expectedAt };
}

/**
 * Drafts, sends and cancels purchase orders, and books their deliveries into stock. Kept in memory.
 * Every order it gives out is a copy: the stored one changes only through these methods, so their
 * access checks and the audit log can't be skipped.
 */
export class PurchaseOrderStore {
  private readonly orders = new Map<string, PurchaseOrder>();
  private nextId = 1;

  constructor(
    private readonly catalog: Catalog,
    private readonly suppliers: SupplierBook,
    private readonly prices: SupplierPriceList,
    private readonly audit: AuditLog,
  ) {}

  /** An admin writes a purchase order to an active supplier, in whole packs, at today's unit costs. */
  draft(user: User, supplierId: string, items: PurchaseItem[], now: Date): PurchaseOrder {
    if (!canManagePurchasing(user)) {
      throw new Error('only an admin drafts purchase orders');
    }
    if (!this.suppliers.isActive(supplierId)) {
      throw new Error(`no active supplier ${supplierId}`);
    }
    if (items.length === 0) {
      throw new Error('a purchase order needs at least one item');
    }
    const lines: PurchaseOrderLine[] = [];
    const seen = new Set<string>();
    for (const item of items) {
      if (!Number.isInteger(item.packs) || item.packs <= 0) {
        throw new Error(`packs of ${item.sku} must be a positive whole number, got ${item.packs}`);
      }
      if (seen.has(item.sku)) {
        throw new Error(`${item.sku} is on the purchase order twice`);
      }
      seen.add(item.sku);
      if (this.catalog.get(item.sku) === null) {
        throw new Error(`unknown SKU ${item.sku}`);
      }
      const price = this.prices.find(supplierId, item.sku);
      if (price === null) {
        throw new Error(`${supplierId} doesn't sell ${item.sku}`);
      }
      lines.push({
        sku: item.sku,
        quantity: item.packs * price.packSize,
        unitCostCents: price.unitCostCents,
        receivedQuantity: 0,
      });
    }
    const order: PurchaseOrder = {
      id: `po-${this.nextId}`,
      supplierId,
      lines,
      status: 'draft',
      sentAt: null,
      expectedAt: null,
    };
    this.nextId += 1;
    this.orders.set(order.id, order);
    this.log(user, 'drafted', order, now);
    return copyOrder(order);
  }

  /** An admin sends a draft to its supplier. The delivery is due after the supplier's lead time. */
  send(user: User, orderId: string, now: Date): PurchaseOrder {
    const order = this.requireForBuyer(user, orderId);
    if (order.status !== 'draft') {
      throw new Error(`purchase order ${orderId} is ${order.status} and can't be sent`);
    }
    const supplier = this.suppliers.get(order.supplierId);
    if (supplier === null || !supplier.active) {
      throw new Error(`no active supplier ${order.supplierId}`);
    }
    order.status = 'sent';
    order.sentAt = new Date(now);
    order.expectedAt = new Date(now.getTime() + supplier.leadDays * DAY_MS);
    this.log(user, 'sent', order, now);
    return copyOrder(order);
  }

  /**
   * An admin cancels an order that hasn't fully arrived. What was already booked in stays in stock;
   * the rest is no longer expected.
   */
  cancel(user: User, orderId: string, now: Date): PurchaseOrder {
    const order = this.requireForBuyer(user, orderId);
    if (order.status === 'received' || order.status === 'cancelled') {
      throw new Error(`purchase order ${orderId} is ${order.status} and can't be cancelled`);
    }
    order.status = 'cancelled';
    this.log(user, 'cancelled', order, now);
    return copyOrder(order);
  }

  /**
   * Staff or an admin book a delivery against a sent or part-received order. The units go into the
   * catalog's stock. A delivery that doesn't fit the order is refused whole, and nothing changes.
   */
  receive(user: User, orderId: string, delivered: DeliveryLine[], now: Date): PurchaseOrder {
    const order = this.orders.get(orderId);
    if (order === undefined || !canHandleStock(user)) {
      throw new Error(`no purchase order ${orderId} that you can book a delivery for`);
    }
    checkDelivery(order, delivered);
    for (const line of delivered) {
      if (this.catalog.get(line.sku) === null) {
        throw new Error(`unknown SKU ${line.sku}`);
      }
    }
    applyDelivery(order, delivered);
    for (const line of delivered) {
      this.catalog.putBack(line.sku, line.quantity);
    }
    this.log(user, 'received', order, now);
    return copyOrder(order);
  }

  /** The purchase order if this user may see purchasing; null when it doesn't exist or they may not. */
  get(user: User, orderId: string): PurchaseOrder | null {
    if (!canHandleStock(user)) {
      return null;
    }
    const order = this.orders.get(orderId);
    if (order === undefined) {
      return null;
    }
    return copyOrder(order);
  }

  /** The orders still expecting a delivery (sent or part-received), oldest first. None for customers. */
  open(user: User): PurchaseOrder[] {
    const open: PurchaseOrder[] = [];
    if (!canHandleStock(user)) {
      return open;
    }
    for (const order of this.orders.values()) {
      if (order.status === 'sent' || order.status === 'part-received') {
        open.push(copyOrder(order));
      }
    }
    return open;
  }

  private requireForBuyer(user: User, orderId: string): PurchaseOrder {
    const order = this.orders.get(orderId);
    if (order === undefined || !canManagePurchasing(user)) {
      throw new Error(`no purchase order ${orderId} that you can change`);
    }
    return order;
  }

  private log(user: User, action: AuditAction, order: PurchaseOrder, now: Date): void {
    this.audit.record({ at: now, userId: user.id, action, purchaseOrderId: order.id });
  }
}
