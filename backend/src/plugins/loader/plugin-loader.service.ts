import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { Logger } from '@nestjs/common';
import type { PluginManifest } from '@platform/contract';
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

  // One broken manifest must not stop the other plugins.
  private async tryReadManifest(folderName: string): Promise<PluginManifest | null> {
    try {
      return await readManifest(join(this.pluginsDir, folderName));
    } catch (error) {
      this.logger.error(`Skipped the folder "${folderName}": ${String(error)}`);
      return null;
    }
  }
}
