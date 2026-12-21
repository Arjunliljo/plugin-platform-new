import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function createPluginsDir(): Promise<string> {
  return mkdtemp(join(tmpdir(), 'plugins-'));
}

export async function writePlugin(
  pluginsDir: string,
  id: string,
  backendCode: string,
  manifest: object = {},
): Promise<void> {
  await mkdir(join(pluginsDir, id));
  await writeFile(join(pluginsDir, id, 'backend.mjs'), backendCode);
  await writeFile(
    join(pluginsDir, id, 'manifest.json'),
    JSON.stringify({
      manifestVersion: 1,
      id,
      name: id,
      description: '',
      version: '1.0.0',
      backendEntry: 'backend.mjs',
      frontendEntry: 'frontend.tsx',
      permissions: [],
      subscribedEvents: [],
      ...manifest,
    }),
  );
}
