import type { BackendPlugin } from '@platform/contract';
import { createNote } from './handlers/create-note.ts';
import { listNotes } from './handlers/list-notes.ts';

// What the host gets when it loads this plugin.
const notes: BackendPlugin = {
  routes: [
    { method: 'GET', path: '/notes', handler: listNotes },
    { method: 'POST', path: '/notes', handler: createNote },
  ],
};

export default notes;
