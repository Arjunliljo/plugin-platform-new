import type { PluginApi } from '@platform/contract';
import { useEffect, useState } from 'react';
import { createNote, fetchNotes, type NoteRecord } from '../api/notes.api.ts';

export function useNotes(api: PluginApi) {
  const [notes, setNotes] = useState<NoteRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchNotes(api).then(setNotes, (reason: Error) => setError(reason.message));
  }, [api]);

  // returns true when the note was saved
  async function addNote(text: string): Promise<boolean> {
    try {
      const note = await createNote(api, text);
      setNotes((current) => [note, ...(current ?? [])]);
      setError(null);
      return true;
    } catch (reason) {
      setError((reason as Error).message);
      return false;
    }
  }

  return { notes, error, addNote };
}
