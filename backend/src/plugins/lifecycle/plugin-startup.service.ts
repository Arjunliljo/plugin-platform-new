import { Injectable, type OnModuleInit } from '@nestjs/common';
import { PluginLoaderService } from '../loader/plugin-loader.service.ts';
import { PluginRegistryService } from '../registry/plugin-registry.service.ts';
import { InstalledPluginsRepository } from '../repositories/installed-plugins.repository.ts';
import { PluginActivatorService } from './plugin-activator.service.ts';

@Injectable()
export class PluginStartupService implements OnModuleInit {
  constructor(
    private readonly loader: PluginLoaderService,
    private readonly registry: PluginRegistryService,
    private readonly installedPlugins: InstalledPluginsRepository,
    private readonly activator: PluginActivatorService,
  ) {}

  // Nest calls this once, when the server starts.
  async onModuleInit(): Promise<void> {
    const manifests = await this.loader.loadManifests();
    for (const manifest of manifests) this.registry.register(manifest);
    await this.restoreInstalled();
  }

  // The status lives in memory. After a restart the database says what was installed.
  private async restoreInstalled(): Promise<void> {
    const rows = await this.installedPlugins.findAll();
    for (const row of rows) {
      const plugin = this.registry.find(row.id);
      if (!plugin) continue;
      plugin.status = 'disabled';
      if (row.enabled) await this.activator.activate(plugin);
    }
  }
}
