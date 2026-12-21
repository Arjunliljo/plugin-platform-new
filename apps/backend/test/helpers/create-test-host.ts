import { resolve } from 'node:path';
import type { PluginRequest } from '@platform/contract';
import { EventBusService } from '../../src/events/event-bus.service.ts';
import { PluginContextService } from '../../src/plugins/context/plugin-context.service.ts';
import { PluginGatewayService } from '../../src/plugins/gateway/plugin-gateway.service.ts';
import { PluginActivatorService } from '../../src/plugins/lifecycle/plugin-activator.service.ts';
import { PluginLifecycleService } from '../../src/plugins/lifecycle/plugin-lifecycle.service.ts';
import { PluginStartupService } from '../../src/plugins/lifecycle/plugin-startup.service.ts';
import { PluginLoaderService } from '../../src/plugins/loader/plugin-loader.service.ts';
import { PluginRegistryService } from '../../src/plugins/registry/plugin-registry.service.ts';
import { InMemoryInstalledPlugins, InMemoryPluginRecords } from './in-memory-repositories.ts';

const REAL_PLUGINS = resolve(import.meta.dirname, '../../../../plugins');

// The real services and the real plugins, only the database is replaced.
// Pass `installed` of another host to simulate a restart.
export async function createTestHost({
  pluginsDir = REAL_PLUGINS,
  installed = new InMemoryInstalledPlugins(),
} = {}) {
  const loader = new PluginLoaderService(pluginsDir);
  const registry = new PluginRegistryService();
  const eventBus = new EventBusService();
  const contexts = new PluginContextService(new InMemoryPluginRecords(), eventBus);
  const activator = new PluginActivatorService(loader, contexts, eventBus);
  const lifecycle = new PluginLifecycleService(registry, installed, activator);
  const gateway = new PluginGatewayService(registry);
  const startup = new PluginStartupService(loader, registry, installed, activator);
  await startup.onModuleInit();

  return {
    registry,
    lifecycle,
    startup,
    installed,
    async start(id: string) {
      await lifecycle.install(id);
      return lifecycle.enable(id);
    },
    call(pluginId: string, method: string, path: string, body?: unknown) {
      const request: PluginRequest = { body, query: {} };
      return gateway.handle(pluginId, method, path, request);
    },
  };
}
