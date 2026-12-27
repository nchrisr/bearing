import { describe, expect, it } from 'vitest';
import { AuditLog } from '../src/audit-log.js';

const at = new Date('2026-12-10T09:00:00Z');

describe('AuditLog', () => {
  it('gives one purchase order\'s entries, oldest first', () => {
    const audit = new AuditLog();
    audit.record({ at, userId: 'u-ada', action: 'drafted', purchaseOrderId: 'po-1' });
    audit.record({ at, userId: 'u-ada', action: 'drafted', purchaseOrderId: 'po-2' });
    audit.record({ at, userId: 'u-ada', action: 'sent', purchaseOrderId: 'po-1' });
    const actions: string[] = [];
    for (const entry of audit.entriesFor('po-1')) {
      actions.push(entry.action);
    }
    expect(actions).toEqual(['drafted', 'sent']);
  });

  it('keeps its entries when a caller changes what it was given back', () => {
    const audit = new AuditLog();
    audit.record({ at, userId: 'u-ada', action: 'drafted', purchaseOrderId: 'po-1' });
    const first = audit.entriesFor('po-1')[0];
    if (first !== undefined) {
      first.userId = 'u-someone-else';
    }
    expect(audit.entriesFor('po-1')[0]?.userId).toBe('u-ada');
  });
});
