import { Injectable, Logger } from '@nestjs/common';
import { getErrorMessage } from '../../common/errors/get-error-message.ts';
import { PluginContextService } from '../context/plugin-context.service.ts';
import { PluginLoaderService } from '../loader/plugin-loader.service.ts';
import type { RegisteredPlugin } from '../registry/registered-plugin.ts';

// Starts and stops a plugin in memory. The database is the job of PluginLifecycleService.
@Injectable()
export class PluginActivatorService {
  private readonly logger = new Logger('PluginActivator');

  constructor(
    private readonly loader: PluginLoaderService,
    private readonly contexts: PluginContextService,
  ) {}

  // Doesn't throw. A plugin that can't start gets the status "failed" and the server goes on.
  async activate(plugin: RegisteredPlugin): Promise<void> {
    try {
      const backend = await this.loader.loadBackend(plugin.manifest);
      plugin.running = { backend, context: this.contexts.create(plugin.manifest) };
      plugin.status = 'enabled';
      plugin.lastError = null;
      this.logger.log(`Started ${plugin.manifest.id} ${plugin.manifest.version}`);
    } catch (error) {
      plugin.running = null;
      plugin.status = 'failed';
      plugin.lastError = `start: ${getErrorMessage(error)}`;
      this.logger.error(`[${plugin.manifest.id}] ${plugin.lastError}`);
    }
  }

  deactivate(plugin: RegisteredPlugin): void {
    plugin.running = null;
    plugin.status = 'disabled';
    plugin.lastError = null;
    this.logger.log(`Stopped ${plugin.manifest.id}`);
  }
}
