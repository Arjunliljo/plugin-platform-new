import { ConflictException, Injectable } from '@nestjs/common';
import { PluginRegistryService } from '../registry/plugin-registry.service.ts';
import type { RegisteredPlugin } from '../registry/registered-plugin.ts';
import { InstalledPluginsRepository } from '../repositories/installed-plugins.repository.ts';

// Always the database first, then memory. If the server stops in between, the next start fixes it.
@Injectable()
export class PluginLifecycleService {
  constructor(
    private readonly registry: PluginRegistryService,
    private readonly installedPlugins: InstalledPluginsRepository,
  ) {}

  async install(id: string): Promise<RegisteredPlugin> {
    const plugin = this.registry.getOrThrow(id);
    if (plugin.status !== 'available') {
      throw new ConflictException(`"${id}" is installed already`);
    }
    await this.installedPlugins.insert(id, plugin.manifest.version);
    plugin.status = 'disabled';
    return plugin;
  }

  // This also deletes the data of the plugin (cascade in schema.prisma).
  async uninstall(id: string): Promise<RegisteredPlugin> {
    const plugin = this.registry.getOrThrow(id);
    if (plugin.status === 'available') {
      throw new ConflictException(`Install "${id}" first`);
    }
    await this.installedPlugins.delete(id);
    plugin.status = 'available';
    return plugin;
  }
}
