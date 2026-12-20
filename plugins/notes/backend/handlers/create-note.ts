import type { PluginContext, PluginRequest, StoredRecord } from '@platform/contract';
import { NOTES_COLLECTION, type Note } from '../note.ts';
import { readNoteText } from '../validation/read-note-text.ts';

export async function createNote(
  request: PluginRequest,
  context: PluginContext,
): Promise<StoredRecord<Note>> {
  const text = readNoteText(request.body);
  return context.storage.insert<Note>(NOTES_COLLECTION, { text });
}
