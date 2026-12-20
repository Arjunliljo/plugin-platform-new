import { PluginError } from '@platform/contract';

const MAX_LENGTH = 280;

export function readNoteText(body: unknown): string {
  const text = (body as { text?: unknown } | undefined)?.text;
  if (typeof text !== 'string' || text.trim() === '') {
    throw new PluginError(400, 'NOTE_EMPTY', 'Write something first');
  }
  if (text.trim().length > MAX_LENGTH) {
    throw new PluginError(400, 'NOTE_TOO_LONG', `A note can have ${MAX_LENGTH} characters`);
  }
  return text.trim();
}
