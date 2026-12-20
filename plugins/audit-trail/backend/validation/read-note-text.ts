// The payload comes from another plugin, so check it instead of importing its types.
export function readNoteText(payload: unknown): string {
  const text = (payload as { text?: unknown } | undefined)?.text;
  if (typeof text !== 'string') throw new Error('The event "note.created" has no text');
  return text;
}
