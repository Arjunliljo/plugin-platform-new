import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import type { BackendPlugin } from '@platform/contract';

// Node remembers every file it has loaded, also one that crashed. With a new number at the end of
// the address it reads the file again, so a plugin can start after its code was fixed.
export async function importPlugin(
  file: string,
  attempt: number,
): Promise<{ default?: BackendPlugin }> {
  return import(`${pathToFileURL(file).href}?attempt=${attempt}`);
}

// Gives the number to the files that the plugin imports. Packages keep their normal address,
// because there must be only one PluginError class.
registerHooks({
  resolve(specifier, context, nextResolve) {
    const resolved = nextResolve(specifier, context);
    const attempt = context.parentURL?.match(/\?attempt=\d+$/)?.[0];
    if (!attempt || !specifier.startsWith('.')) return resolved;
    return { ...resolved, url: resolved.url + attempt };
  },
});
