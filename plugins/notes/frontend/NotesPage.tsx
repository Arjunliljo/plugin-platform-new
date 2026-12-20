import type { PluginPageProps } from '@platform/contract';
import { NoteForm } from './components/NoteForm.tsx';
import { NoteList } from './components/NoteList.tsx';
import { useNotes } from './hooks/useNotes.ts';
import styles from './notes.module.css';

export function NotesPage({ api }: PluginPageProps) {
  const { notes, error, addNote } = useNotes(api);

  return (
    <>
      <NoteForm onSubmit={addNote} />
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {notes ? <NoteList notes={notes} /> : !error && <div aria-busy="true" />}
    </>
  );
}
