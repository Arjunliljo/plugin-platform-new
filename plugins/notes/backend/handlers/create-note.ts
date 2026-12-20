import type { PluginContext, PluginRequest, StoredRecord } from '@platform/contract';
import { NOTES_COLLECTION, type Note } from '../note.ts';

export async function createNote(
  request: PluginRequest,
  context: PluginContext,
): Promise<StoredRecord<Note>> {
  const { text } = request.body as Note;
  return context.storage.insert<Note>(NOTES_COLLECTION, { text });
}
