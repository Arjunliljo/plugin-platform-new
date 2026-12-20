import type { BackendPlugin } from '@platform/contract';
import { listAuditEntries } from './handlers/list-audit-entries.ts';
import { recordNoteCreated } from './handlers/record-note-created.ts';

const auditTrail: BackendPlugin = {
  routes: [{ method: 'GET', path: '/entries', handler: listAuditEntries }],
  eventHandlers: { 'note.created': recordNoteCreated },
};

export default auditTrail;
