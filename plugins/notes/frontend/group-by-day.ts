import type { NoteRecord } from './api/notes.api.ts';

interface Day {
  day: string;
  notes: NoteRecord[];
}

// The notes are sorted already, so a new day starts when the name changes.
export function groupByDay(notes: NoteRecord[]): Day[] {
  const days: Day[] = [];
  for (const note of notes) {
    const day = getDayName(new Date(note.createdAt));
    const current = days.at(-1);
    if (current?.day === day) current.notes.push(note);
    else days.push({ day, notes: [note] });
  }
  return days;
}

function getDayName(date: Date): string {
  const isToday = date.toDateString() === new Date().toDateString();
  return isToday ? 'Today' : date.toLocaleDateString(undefined, { dateStyle: 'long' });
}
