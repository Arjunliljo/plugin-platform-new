import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { PluginManifest } from '@platform/contract';
import { readManifest } from './read-manifest.ts';

export class PluginLoaderService {
  constructor(private readonly pluginsDir: string) {}

  // Only reads the manifests. No plugin code runs here.
  async loadManifests(): Promise<PluginManifest[]> {
    const entries = await readdir(this.pluginsDir, { withFileTypes: true });
    const folders = entries.filter((entry) => entry.isDirectory());
    return Promise.all(folders.map((folder) => readManifest(join(this.pluginsDir, folder.name))));
  }
}
