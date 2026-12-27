export type AuditAction = 'drafted' | 'sent' | 'cancelled' | 'received';

/** One purchasing action: who did what to which purchase order, and when. */
export interface AuditEntry {
  at: Date;
  userId: string;
  action: AuditAction;
  purchaseOrderId: string;
}

/** A record of purchasing actions, oldest first. Kept in memory. Entries are never changed. */
export class AuditLog {
  private readonly entries: AuditEntry[] = [];

  record(entry: AuditEntry): void {
    this.entries.push({ ...entry });
  }

  /** The entries for one purchase order, oldest first. */
  entriesFor(purchaseOrderId: string): AuditEntry[] {
    const found: AuditEntry[] = [];
    for (const entry of this.entries) {
      if (entry.purchaseOrderId === purchaseOrderId) {
        found.push({ ...entry });
      }
    }
    return found;
  }
}
