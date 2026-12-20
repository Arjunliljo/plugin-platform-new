import type { PluginContext, PluginRequest, StoredRecord } from '@platform/contract';
import { NOTES_COLLECTION, type Note } from '../note.ts';

const MAX_NOTES = 50;

export async function listNotes(
  _request: PluginRequest,
  context: PluginContext,
): Promise<StoredRecord<Note>[]> {
  return context.storage.list<Note>(NOTES_COLLECTION, MAX_NOTES);
}
