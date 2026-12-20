import type { PluginApi } from '@platform/contract';

export interface AuditRecord {
  id: string;
  data: { eventName: string; source: string; message: string; occurredAt: string };
}

export function fetchAuditEntries(api: PluginApi): Promise<AuditRecord[]> {
  return api.get('/entries');
}
