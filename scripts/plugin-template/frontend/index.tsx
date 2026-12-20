import type { PluginPageProps, StoredRecord } from '@platform/contract';
import { useEffect, useState, type FormEvent } from 'react';

type Item = StoredRecord<{ text: string }>;

export default function Page({ api }: PluginPageProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<Item[]>('/items').then(setItems, (reason: Error) => setError(reason.message));
  }, [api]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const item = await api.post<Item>('/items', { text });
      setItems([item, ...items]);
      setText('');
      setError('');
    } catch (reason) {
      setError((reason as Error).message);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <input
          aria-label="New item"
          placeholder="Add an item"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button>Add</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <ul>
        {items.map((item) => (
          <li key={item.id}>{item.data.text}</li>
        ))}
      </ul>
    </>
  );
}
