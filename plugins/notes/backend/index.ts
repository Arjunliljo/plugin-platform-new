import type { BackendPlugin } from '@platform/contract';

// What the host gets when it loads this plugin.
const notes: BackendPlugin = {
  routes: [{ method: 'GET', path: '/notes', handler: async () => [] }],
};

export default notes;
