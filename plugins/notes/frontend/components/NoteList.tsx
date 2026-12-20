import type { NoteRecord } from '../api/notes.api.ts';
import { groupByDay } from '../group-by-day.ts';
import styles from '../notes.module.css';

interface Props {
  notes: NoteRecord[];
}

export function NoteList({ notes }: Props) {
  if (notes.length === 0) return <p>No notes yet. Write the first one above.</p>;

  return groupByDay(notes).map(({ day, notes: notesOfDay }) => (
    <section key={day} className={styles.day}>
      <h2>{day}</h2>
      <ul>
        {notesOfDay.map((note) => (
          <li key={note.id}>
            <span>{note.data.text}</span>
            <time dateTime={note.createdAt}>{formatTime(note.createdAt)}</time>
          </li>
        ))}
      </ul>
    </section>
  ));
}

function formatTime(isoDate: string): string {
  return new Date(isoDate).toLocaleTimeString(undefined, { timeStyle: 'short' });
}
