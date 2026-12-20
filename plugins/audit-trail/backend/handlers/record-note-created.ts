import type { PluginContext, PluginEvent } from '@platform/contract';
import { AUDIT_COLLECTION, type AuditEntry } from '../audit-entry.ts';
import { readNoteText } from '../validation/read-note-text.ts';

export async function recordNoteCreated(event: PluginEvent, context: PluginContext): Promise<void> {
  await context.storage.insert<AuditEntry>(AUDIT_COLLECTION, {
    eventName: event.name,
    source: event.source,
    message: `Note created: ${readNoteText(event.payload)}`,
    occurredAt: event.occurredAt,
  });
  context.logger.info(`Recorded ${event.name} from ${event.source}`);
}
