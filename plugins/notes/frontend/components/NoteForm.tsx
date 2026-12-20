import { useState, type FormEvent } from 'react';
import styles from '../notes.module.css';

const MAX_LENGTH = 280;
const SHOW_COUNTER_FROM = 240;

interface Props {
  onSubmit: (text: string) => Promise<boolean>;
}

export function NoteForm({ onSubmit }: Props) {
  const [text, setText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    const wasSaved = await onSubmit(text);
    if (wasSaved) setText('');
    setIsSaving(false);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <input
        aria-label="New note"
        placeholder="Write a note and press Enter"
        maxLength={MAX_LENGTH}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {text.length >= SHOW_COUNTER_FROM && (
        <span className={styles.counter}>{MAX_LENGTH - text.length} left</span>
      )}
      <button type="submit" disabled={isSaving}>
        Add note
      </button>
    </form>
  );
}
