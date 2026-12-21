import type { RegisteredPlugin } from '../registry/registered-plugin.ts';

// One change per plugin at a time. Otherwise a quick "disable" could overtake an "enable" that is
// still loading the code, and the plugin would run although it is switched off.
export function runInOrder<T>(plugin: RegisteredPlugin, change: () => Promise<T>): Promise<T> {
  const result = plugin.lastChange.then(change);
  plugin.lastChange = result.catch(() => undefined); // the next change runs even if this one failed
  return result;
}
