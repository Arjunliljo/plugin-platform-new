import { Logger, type INestApplicationContext } from '@nestjs/common';
import { PluginGatewayService } from '../plugins/gateway/plugin-gateway.service.ts';
import { PluginLifecycleService } from '../plugins/lifecycle/plugin-lifecycle.service.ts';
import { PluginRegistryService } from '../plugins/registry/plugin-registry.service.ts';

const DEMO_NOTES = ['Welcome to the demo', 'Open Audit trail to see that this note was recorded'];

// Calls the gateway like a real request, so the audit entries come from real events.
export async function seedDemo(app: INestApplicationContext): Promise<void> {
  if (isInstalledAlready(app)) {
    new Logger('Seed').log('Nothing to do, plugins are installed already');
    return;
  }
  await installAllPlugins(app);
  await createDemoNotes(app);
  new Logger('Seed').log(`Installed every plugin and wrote ${DEMO_NOTES.length} notes`);
}

// Running the seed twice must not undo what somebody changed in between.
function isInstalledAlready(app: INestApplicationContext): boolean {
  const plugins = app.get(PluginRegistryService).findAll();
  return plugins.some((plugin) => plugin.status !== 'available');
}

async function installAllPlugins(app: INestApplicationContext): Promise<void> {
  const lifecycle = app.get(PluginLifecycleService);
  for (const { manifest } of app.get(PluginRegistryService).findAll()) {
    await lifecycle.install(manifest.id);
    await lifecycle.enable(manifest.id);
  }
}

async function createDemoNotes(app: INestApplicationContext): Promise<void> {
  const gateway = app.get(PluginGatewayService);
  for (const text of DEMO_NOTES) {
    await gateway.handle('notes', 'POST', '/notes', { body: { text }, query: {} });
  }
}
