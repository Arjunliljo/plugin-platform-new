import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Logger } from '@nestjs/common';
import type { BackendPlugin, PluginManifest } from '@platform/contract';
import { getErrorMessage } from '../../common/errors/get-error-message.ts';
import { readManifest } from './read-manifest.ts';

export class PluginLoaderService {
  private readonly logger = new Logger('PluginLoader');

  constructor(private readonly pluginsDir: string) {}

  // Only reads the manifests. No plugin code runs here.
  async loadManifests(): Promise<PluginManifest[]> {
    const entries = await readdir(this.pluginsDir, { withFileTypes: true });
    const folders = entries.filter((entry) => entry.isDirectory());
    const manifests = await Promise.all(folders.map((folder) => this.tryReadManifest(folder.name)));
    return manifests.filter((manifest) => manifest !== null);
  }

  async loadManifest(id: string): Promise<PluginManifest> {
    return readManifest(join(this.pluginsDir, id));
  }

  // Called when a plugin is enabled. This is the first time code of the plugin runs.
  async loadBackend(manifest: PluginManifest): Promise<BackendPlugin> {
    const file = join(this.pluginsDir, manifest.id, manifest.backendEntry);
    const module: { default?: BackendPlugin } = await import(pathToFileURL(file).href);
    if (!module.default) throw new Error(`${manifest.backendEntry} has no default export`);
    return module.default;
  }

  // One broken manifest must not stop the other plugins.
  private async tryReadManifest(folderName: string): Promise<PluginManifest | null> {
    try {
      return await readManifest(join(this.pluginsDir, folderName));
    } catch (error) {
      this.logger.error(`Skipped the folder "${folderName}": ${getErrorMessage(error)}`);
      return null;
    }
  }
}
