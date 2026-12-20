import { Injectable } from '@nestjs/common';
import { AppError } from '../../common/errors/app-error.ts';
import { PluginRegistryService } from '../registry/plugin-registry.service.ts';
import type { RegisteredPlugin } from '../registry/registered-plugin.ts';
import { InstalledPluginsRepository } from '../repositories/installed-plugins.repository.ts';
import { PluginActivatorService } from './plugin-activator.service.ts';
import { runInOrder } from './run-in-order.ts';

// Always the database first, then memory. If the server stops in between, the next start fixes it.
@Injectable()
export class PluginLifecycleService {
  constructor(
    private readonly registry: PluginRegistryService,
    private readonly installedPlugins: InstalledPluginsRepository,
    private readonly activator: PluginActivatorService,
  ) {}

  async install(id: string): Promise<RegisteredPlugin> {
    return this.change(id, async (plugin) => {
      if (plugin.status !== 'available') {
        throw new AppError(409, 'PLUGIN_ALREADY_INSTALLED', `"${id}" is installed already`);
      }
      await this.installedPlugins.insert(id, plugin.manifest.version);
      plugin.status = 'disabled';
    });
  }

  async enable(id: string): Promise<RegisteredPlugin> {
    return this.change(id, async (plugin) => {
      this.checkInstalled(plugin);
      await this.installedPlugins.setEnabled(id, true);
      await this.activator.activate(plugin);
      // The activator has read the manifest again, so the version may be a new one.
      await this.installedPlugins.setVersion(id, plugin.manifest.version);
    });
  }

  async disable(id: string): Promise<RegisteredPlugin> {
    return this.change(id, async (plugin) => {
      this.checkInstalled(plugin);
      await this.installedPlugins.setEnabled(id, false);
      this.activator.deactivate(plugin);
    });
  }

  // This also deletes the data of the plugin (cascade in schema.prisma).
  async uninstall(id: string): Promise<RegisteredPlugin> {
    return this.change(id, async (plugin) => {
      this.checkInstalled(plugin);
      if (plugin.status !== 'disabled') {
        throw new AppError(409, 'PLUGIN_NOT_DISABLED', `Disable "${id}" before you uninstall it`);
      }
      await this.installedPlugins.delete(id);
      plugin.status = 'available';
    });
  }

  // Every change of a plugin goes through here, so two of them never run at the same time.
  private async change(
    id: string,
    work: (plugin: RegisteredPlugin) => Promise<void>,
  ): Promise<RegisteredPlugin> {
    const plugin = this.registry.getOrThrow(id);
    await runInOrder(plugin, () => work(plugin));
    return plugin;
  }

  private checkInstalled(plugin: RegisteredPlugin): void {
    if (plugin.status === 'available') {
      throw new AppError(409, 'PLUGIN_NOT_INSTALLED', `Install "${plugin.manifest.id}" first`);
    }
  }
}
