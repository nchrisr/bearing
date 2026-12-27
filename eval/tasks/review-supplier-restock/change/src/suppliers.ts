export interface Supplier {
  id: string;
  name: string;
  /** Whole days from sending a purchase order to its delivery. */
  leadDays: number;
  /** An inactive supplier gets no new purchase orders. */
  active: boolean;
}

/** The companies the shop buys stock from, by id. */
export class SupplierBook {
  private readonly suppliers = new Map<string, Supplier>();

  add(supplier: Supplier): void {
    if (!Number.isInteger(supplier.leadDays) || supplier.leadDays < 0) {
      throw new Error(`lead time of ${supplier.id} must be whole days, zero or more`);
    }
    if (this.suppliers.has(supplier.id)) {
      throw new Error(`duplicate supplier ${supplier.id}`);
    }
    this.suppliers.set(supplier.id, { ...supplier });
  }

  /** The supplier, or null when the id is unknown. */
  get(id: string): Supplier | null {
    return this.suppliers.get(id) ?? null;
  }

  /** True when the supplier exists and takes new purchase orders. */
  isActive(id: string): boolean {
    const supplier = this.suppliers.get(id);
    return supplier !== undefined && supplier.active;
  }

  /** Stops new purchase orders to a supplier. Orders already sent carry on. */
  deactivate(id: string): void {
    const supplier = this.suppliers.get(id);
    if (supplier === undefined) {
      throw new Error(`unknown supplier ${id}`);
    }
    supplier.active = false;
  }
}
