import type { PluginContext, PluginRequest, StoredRecord } from '@platform/contract';
import { NOTES_COLLECTION, type Note } from '../note.ts';
import { readNoteText } from '../validation/read-note-text.ts';

export async function createNote(
  request: PluginRequest,
  context: PluginContext,
): Promise<StoredRecord<Note>> {
  const text = readNoteText(request.body);
  const note = await context.storage.insert<Note>(NOTES_COLLECTION, { text });
  // Notes does not know who listens. The host passes the event on.
  await context.events.publish('note.created', { noteId: note.id, text });
  return note;
}
