import { PluginError, type BackendPlugin } from '@platform/contract';

interface Item {
  text: string;
}

const plugin: BackendPlugin = {
  routes: [
    {
      method: 'GET',
      path: '/items',
      handler: async (_request, context) => context.storage.list<Item>('items', 50),
    },
    {
      method: 'POST',
      path: '/items',
      handler: async (request, context) => {
        const { text } = (request.body ?? {}) as Partial<Item>;
        if (!text) throw new PluginError(400, 'TEXT_EMPTY', 'Write something first');
        return context.storage.insert<Item>('items', { text });
      },
    },
  ],
  eventHandlers: {
    'note.created': async (event, context) => {
      const text = (event.payload as { text?: unknown } | undefined)?.text;
      if (typeof text !== 'string') throw new Error('The event "note.created" has no text');
      await context.storage.insert<Item>('items', { text: `From Notes: ${text}` });
    },
  },
};

export default plugin;
