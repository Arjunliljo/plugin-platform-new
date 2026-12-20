export const AUDIT_COLLECTION = 'entries';

export interface AuditEntry {
  eventName: string;
  source: string;
  message: string;
  occurredAt: string;
}
