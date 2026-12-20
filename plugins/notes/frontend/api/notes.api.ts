import type { PluginApi } from '@platform/contract';

export interface NoteRecord {
  id: string;
  data: { text: string };
  createdAt: string;
}

export function fetchNotes(api: PluginApi): Promise<NoteRecord[]> {
  return api.get('/notes');
}

export function createNote(api: PluginApi, text: string): Promise<NoteRecord> {
  return api.post('/notes', { text });
}
