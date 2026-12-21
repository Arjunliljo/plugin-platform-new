import { describe, expect, it } from 'vitest';
import { createTestHost } from './helpers/create-test-host.ts';
import { createPluginsDir, writePlugin } from './helpers/write-plugin.ts';

const SLOW_PLUGIN = `await new Promise((resolve) => setTimeout(resolve, 100));
export default {};`;

describe('plugin registry and lifecycle', () => {
  it('finds the plugins in the folder', async () => {
    const { registry } = await createTestHost();
    const ids = registry.findAll().map((plugin) => plugin.manifest.id);
    expect(ids).toEqual(expect.arrayContaining(['audit-trail', 'notes']));
  });

  it('finds a folder that was added while the server runs', async () => {
    const pluginsDir = await createPluginsDir();
    await writePlugin(pluginsDir, 'first', 'export default {};');
    const { startup, start, registry } = await createTestHost({ pluginsDir });
    await start('first');

    await writePlugin(pluginsDir, 'second', 'export default {};');
    const newPlugins = await startup.scan();

    expect(newPlugins.map((plugin) => plugin.manifest.id)).toEqual(['second']);
    expect(registry.getOrThrow('first').status).toBe('enabled');
    expect((await start('second')).status).toBe('enabled');
  });

  it('does not load the code of a plugin before it is enabled', async () => {
    const { registry, lifecycle } = await createTestHost();
    await lifecycle.install('notes');
    expect(registry.getOrThrow('notes')).toMatchObject({ status: 'disabled', running: null });
  });

  it('refuses a call to a disabled plugin', async () => {
    const { start, lifecycle, call } = await createTestHost();
    await start('notes');
    await lifecycle.disable('notes');
    await expect(call('notes', 'GET', '/notes')).rejects.toMatchObject({
      code: 'PLUGIN_NOT_ENABLED',
    });
  });

  it('remembers after a restart what was enabled', async () => {
    const before = await createTestHost();
    await before.start('notes');
    await before.lifecycle.install('audit-trail');

    const after = await createTestHost({ installed: before.installed });
    expect(after.registry.getOrThrow('notes').status).toBe('enabled');
    expect(after.registry.getOrThrow('audit-trail').status).toBe('disabled');
  });

  it('stays off when it is disabled while it is still starting', async () => {
    const pluginsDir = await createPluginsDir();
    await writePlugin(pluginsDir, 'slow', SLOW_PLUGIN);
    const { lifecycle, registry, installed, call } = await createTestHost({ pluginsDir });
    await lifecycle.install('slow');

    await Promise.all([lifecycle.enable('slow'), lifecycle.disable('slow')]);

    expect(registry.getOrThrow('slow')).toMatchObject({ status: 'disabled', running: null });
    expect(await installed.findAll()).toMatchObject([{ id: 'slow', enabled: false }]);
    await expect(call('slow', 'GET', '/')).rejects.toMatchObject({ code: 'PLUGIN_NOT_ENABLED' });
  });

  it('keeps a plugin off after a major update', async () => {
    const before = await createTestHost();
    await before.start('notes');
    await before.installed.setVersion('notes', '0.9.0');

    const after = await createTestHost({ installed: before.installed });
    expect(after.registry.getOrThrow('notes').status).toBe('disabled');
  });

  it('uninstalls only a disabled plugin', async () => {
    const { start, lifecycle, registry } = await createTestHost();
    await start('notes');
    await expect(lifecycle.uninstall('notes')).rejects.toMatchObject({
      code: 'PLUGIN_NOT_DISABLED',
    });
    await lifecycle.disable('notes');
    await lifecycle.uninstall('notes');
    expect(registry.getOrThrow('notes').status).toBe('available');
  });
});
