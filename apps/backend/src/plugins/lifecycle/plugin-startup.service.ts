import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { PluginLoaderService } from '../loader/plugin-loader.service.ts';
import { PluginRegistryService } from '../registry/plugin-registry.service.ts';
import type { RegisteredPlugin } from '../registry/registered-plugin.ts';
import {
  InstalledPluginsRepository,
  type InstalledPluginRow,
} from '../repositories/installed-plugins.repository.ts';
import { isMajorUpdate } from './is-major-update.ts';
import { PluginActivatorService } from './plugin-activator.service.ts';
import { runInOrder } from './run-in-order.ts';

@Injectable()
export class PluginStartupService implements OnModuleInit {
  private readonly logger = new Logger('PluginStartup');

  constructor(
    private readonly loader: PluginLoaderService,
    private readonly registry: PluginRegistryService,
    private readonly installedPlugins: InstalledPluginsRepository,
    private readonly activator: PluginActivatorService,
  ) {}

  // Nest calls this once, when the server starts.
  async onModuleInit(): Promise<void> {
    await this.scan();
  }

  // Runs at server start, and again for POST /api/plugins/scan.
  async scan(): Promise<RegisteredPlugin[]> {
    const newPlugins = await this.registerNewPlugins();
    const rows = await this.installedPlugins.findAll();
    this.warnAboutMissingFolders(rows);

    for (const plugin of newPlugins) {
      const row = rows.find((item) => item.id === plugin.manifest.id);
      if (row) await runInOrder(plugin, () => this.restore(plugin, row));
    }
    return newPlugins;
  }

  // A plugin that is registered already is left alone, so a scan never disturbs a running plugin.
  private async registerNewPlugins(): Promise<RegisteredPlugin[]> {
    const manifests = await this.loader.loadManifests();
    const newManifests = manifests.filter(({ id }) => !this.registry.find(id));
    return newManifests.map((manifest) => this.registry.register(manifest));
  }

  private warnAboutMissingFolders(rows: InstalledPluginRow[]): void {
    for (const { id } of rows) {
      if (!this.registry.find(id)) {
        this.logger.warn(`"${id}" is installed, but its folder is missing or broken`);
      }
    }
  }

  // The status lives in memory. The database says what was installed and what was switched on.
  private async restore(plugin: RegisteredPlugin, row: InstalledPluginRow): Promise<void> {
    plugin.status = 'disabled';
    const mayStart = await this.applyUpdate(plugin, row);
    if (row.enabled && mayStart) await this.activator.activate(plugin);
  }

  // Returns false for a major update. It stays off until somebody enables it again.
  private async applyUpdate(plugin: RegisteredPlugin, row: InstalledPluginRow): Promise<boolean> {
    const { id, version } = plugin.manifest;
    if (version === row.version) return true;

    this.logger.log(`${id} changed from ${row.version} to ${version}`);
    const isMajor = isMajorUpdate(row.version, version);
    if (isMajor) await this.installedPlugins.setEnabled(id, false);
    await this.installedPlugins.setVersion(id, version);
    return !isMajor;
  }
}
