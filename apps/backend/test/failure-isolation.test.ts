import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestHost } from './helpers/create-test-host.ts';
import { createPluginsDir, writePlugin } from './helpers/write-plugin.ts';

// Saves and then publishes, like Notes.
const GOOD_PLUGIN = `export default {
  routes: [
    { method: 'GET', path: '/', handler: async () => 'fine' },
    { method: 'POST', path: '/', handler: async (_, context) => {
      await context.storage.insert('things', {});
      await context.events.publish('thing.created', {});
      return 'saved';
    } },
  ],
};`;

const BAD_PLUGIN = `export default {
  routes: [
    { method: 'GET', path: '/crash', handler: async () => { throw new Error('Boom'); } },
    { method: 'GET', path: '/hang', handler: () => new Promise(() => {}) },
    { method: 'GET', path: '/steal', handler: async (_, context) => context.storage.list('x', 1) },
  ],
  eventHandlers: { 'thing.created': async () => { throw new Error('Boom'); } },
};`;

const HANGING_LISTENER = `export default {
  eventHandlers: { 'thing.created': () => new Promise(() => {}) },
};`;

// Runs in its own process, because the question is whether that process survives.
const LATE_ERRORS = `
  import { catchLateErrors } from './src/plugins/isolation/catch-late-errors.ts';
  catchLateErrors();
  setTimeout(() => { throw new Error('late throw'); }, 1);
  Promise.reject(new Error('missing await'));
  setTimeout(() => console.log('still running'), 50);
`;

const STORING_PLUGIN = `export default {
  routes: [
    { method: 'GET', path: '/', handler: async (_, context) => context.storage.list('items', 10) },
    { method: 'POST', path: '/', handler: async ({ body }, context) =>
      context.storage.insert('items', body) },
  ],
};`;

describe('failure isolation', () => {
  let pluginsDir: string;

  beforeEach(async () => {
    pluginsDir = await createPluginsDir();
    await writePlugin(pluginsDir, 'good', GOOD_PLUGIN, {
      permissions: ['storage:write', 'events:publish'],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('turns a crash in a plugin into an error of that plugin only', async () => {
    await writePlugin(pluginsDir, 'bad', BAD_PLUGIN);
    const { start, call, registry } = await createTestHost({ pluginsDir });
    await start('good');
    await start('bad');

    await expect(call('bad', 'GET', '/crash')).rejects.toMatchObject({ code: 'PLUGIN_FAILED' });
    expect(registry.getOrThrow('bad').lastError).toContain('Boom');
    expect(await call('good', 'GET', '/')).toBe('fine');
  });

  it('stops waiting for a plugin that never answers', async () => {
    await writePlugin(pluginsDir, 'bad', BAD_PLUGIN);
    const { start, call, registry } = await createTestHost({ pluginsDir });
    await start('bad');

    vi.useFakeTimers();
    const answer = expect(call('bad', 'GET', '/hang')).rejects.toMatchObject({
      code: 'PLUGIN_FAILED',
    });
    await vi.advanceTimersByTimeAsync(5000);
    await answer;
    expect(registry.getOrThrow('bad').lastError).toContain('No answer after 5000 ms');
  });

  it('does not let a failing listener reach the publisher', async () => {
    await writePlugin(pluginsDir, 'bad', BAD_PLUGIN, { subscribedEvents: ['thing.created'] });
    const { start, call, registry } = await createTestHost({ pluginsDir });
    await start('good');
    await start('bad');

    expect(await call('good', 'POST', '/')).toBe('saved');
    expect(registry.getOrThrow('bad').lastError).toContain('Boom');
  });

  it('does not let a listener that never answers break the publisher', async () => {
    const manifest = { subscribedEvents: ['thing.created'] };
    await writePlugin(pluginsDir, 'hanging', HANGING_LISTENER, manifest);
    const { start, call, registry } = await createTestHost({ pluginsDir });
    await start('good');
    await start('hanging');

    vi.useFakeTimers();
    const answer = expect(call('good', 'POST', '/')).resolves.toBe('saved');
    await vi.advanceTimersByTimeAsync(5000);
    await answer;
    expect(registry.getOrThrow('good').lastError).toBeNull();
    expect(registry.getOrThrow('hanging').lastError).toContain('No answer after 5000 ms');
  });

  it('keeps the server running when a plugin throws after its call has ended', async () => {
    const { stdout, stderr } = await promisify(execFile)(
      process.execPath,
      ['--input-type=module', '--eval', LATE_ERRORS],
      { cwd: join(import.meta.dirname, '..') },
    );
    const output = stdout + stderr;
    expect(output).toContain('late throw');
    expect(output).toContain('missing await');
    expect(output).toContain('still running');
  });

  it('refuses a capability the manifest does not ask for', async () => {
    await writePlugin(pluginsDir, 'bad', BAD_PLUGIN);
    const { start, call } = await createTestHost({ pluginsDir });
    await start('bad');

    await expect(call('bad', 'GET', '/steal')).rejects.toMatchObject({
      code: 'PERMISSION_DENIED',
    });
  });

  it('keeps the data of two plugins apart, even with the same collection name', async () => {
    const permissions = ['storage:read', 'storage:write'];
    await writePlugin(pluginsDir, 'one', STORING_PLUGIN, { permissions });
    await writePlugin(pluginsDir, 'two', STORING_PLUGIN, { permissions });
    const { start, call } = await createTestHost({ pluginsDir });
    await start('one');
    await start('two');

    await call('one', 'POST', '/', { text: 'from one' });
    expect(await call('one', 'GET', '/')).toHaveLength(1);
    expect(await call('two', 'GET', '/')).toEqual([]);
  });

  it('marks a plugin as failed when it was made for another version of the contract', async () => {
    await writePlugin(pluginsDir, 'future', GOOD_PLUGIN, { manifestVersion: 2 });
    const { start } = await createTestHost({ pluginsDir });

    const plugin = await start('future');
    expect(plugin.status).toBe('failed');
    expect(plugin.lastError).toContain('version 2');
  });

  it('starts after the code was fixed, without a restart of the server', async () => {
    await writePlugin(pluginsDir, 'new', `export { default } from './part.mjs';`);
    const part = join(pluginsDir, 'new', 'part.mjs');
    await writeFile(part, `throw new Error('Boom');`);
    const { start, lifecycle, call } = await createTestHost({ pluginsDir });
    expect((await start('new')).status).toBe('failed');

    await writeFile(part, GOOD_PLUGIN);
    const plugin = await lifecycle.enable('new');

    expect(plugin).toMatchObject({ status: 'enabled', lastError: null });
    expect(await call('new', 'GET', '/')).toBe('fine');
  });

  it('starts after the manifest was fixed, without a restart of the server', async () => {
    await writePlugin(pluginsDir, 'new', GOOD_PLUGIN, { backendEntry: 'typo.mjs' });
    const { start, lifecycle } = await createTestHost({ pluginsDir });
    expect((await start('new')).status).toBe('failed');

    const file = join(pluginsDir, 'new', 'manifest.json');
    await writeFile(file, (await readFile(file, 'utf8')).replace('typo.mjs', 'backend.mjs'));

    expect((await lifecycle.enable('new')).status).toBe('enabled');
  });

  it('skips a broken manifest and loads the rest', async () => {
    await writePlugin(pluginsDir, 'bad', BAD_PLUGIN);
    await writeFile(join(pluginsDir, 'bad', 'manifest.json'), '{ not json');
    const { registry } = await createTestHost({ pluginsDir });

    expect(registry.findAll().map((plugin) => plugin.manifest.id)).toEqual(['good']);
  });
});
