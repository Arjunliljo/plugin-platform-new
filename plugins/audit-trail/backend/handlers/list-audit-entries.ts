import type { PluginContext, PluginRequest, StoredRecord } from '@platform/contract';
import { AUDIT_COLLECTION, type AuditEntry } from '../audit-entry.ts';

const MAX_ENTRIES = 20;

export async function listAuditEntries(
  _request: PluginRequest,
  context: PluginContext,
): Promise<StoredRecord<AuditEntry>[]> {
  return context.storage.list<AuditEntry>(AUDIT_COLLECTION, MAX_ENTRIES);
}
