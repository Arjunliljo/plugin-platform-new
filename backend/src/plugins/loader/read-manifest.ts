import { readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import type { PluginManifest } from '@platform/contract';
import { manifestSchema } from './manifest.schema.ts';

export async function readManifest(pluginFolder: string): Promise<PluginManifest> {
  const text = await readFile(join(pluginFolder, 'manifest.json'), 'utf8');
  const manifest = manifestSchema.parse(JSON.parse(text));
  if (manifest.id !== basename(pluginFolder)) {
    throw new Error(`The id "${manifest.id}" has to be the same as the folder name`);
  }
  return manifest;
}
