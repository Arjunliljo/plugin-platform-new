import { Injectable, Logger } from '@nestjs/common';
import type { BackendPlugin } from '@platform/contract';
import { EventBusService } from '../../events/event-bus.service.ts';
import { PluginContextService } from '../context/plugin-context.service.ts';
import { runSafely } from '../isolation/run-safely.ts';
import { checkManifestVersion } from '../loader/check-manifest-version.ts';
import { PluginLoaderService } from '../loader/plugin-loader.service.ts';
import type { RegisteredPlugin, RunningPlugin } from '../registry/registered-plugin.ts';

// Starts and stops a plugin in memory. The database is the job of PluginLifecycleService.
@Injectable()
export class PluginActivatorService {
  private readonly logger = new Logger('PluginActivator');

  constructor(
    private readonly loader: PluginLoaderService,
    private readonly contexts: PluginContextService,
    private readonly eventBus: EventBusService,
  ) {}

  // Doesn't throw. A plugin that can't start gets the status "failed" and the server goes on.
  async activate(plugin: RegisteredPlugin): Promise<void> {
    try {
      const backend = await runSafely(plugin, 'start', () => this.loadBackend(plugin));
      this.start(plugin, backend);
    } catch {
      // runSafely has written the reason to lastError and to the log already
      this.stop(plugin);
      plugin.status = 'failed';
      plugin.failedStarts += 1; // so the next try reads the code again
    }
  }

  deactivate(plugin: RegisteredPlugin): void {
    this.stop(plugin);
    plugin.status = 'disabled';
    plugin.lastError = null;
    this.logger.log(`Stopped ${plugin.manifest.id}`);
  }

  private async loadBackend(plugin: RegisteredPlugin): Promise<BackendPlugin> {
    // Read it again, because somebody may have changed it since the server started.
    plugin.manifest = await this.loader.loadManifest(plugin.manifest.id);
    checkManifestVersion(plugin.manifest);
    return this.loader.loadBackend(plugin.manifest, plugin.failedStarts);
  }

  private start(plugin: RegisteredPlugin, backend: BackendPlugin): void {
    this.stop(plugin); // otherwise enabling twice would subscribe twice
    const running = { backend, context: this.contexts.create(plugin.manifest) };
    this.subscribeToEvents(plugin, running);
    plugin.running = running;
    plugin.status = 'enabled';
    plugin.lastError = null;
    this.logger.log(`Started ${plugin.manifest.id} ${plugin.manifest.version}`);
  }

  private stop(plugin: RegisteredPlugin): void {
    this.eventBus.unsubscribeAll(plugin.manifest.id);
    plugin.running = null;
  }

  // Only the events that the manifest lists. The handler runs through runSafely like a route.
  private subscribeToEvents(plugin: RegisteredPlugin, { backend, context }: RunningPlugin): void {
    for (const eventName of plugin.manifest.subscribedEvents) {
      const handler = backend.eventHandlers?.[eventName];
      if (!handler) continue;
      this.eventBus.subscribe(eventName, plugin.manifest.id, (event) =>
        runSafely(plugin, `event ${eventName}`, () => handler(event, context)),
      );
    }
  }
}
