import type { BackendPlugin, PluginRoute } from '@platform/contract';

// Exact match only. Params like /notes/:id are not supported.
export function findRoute(
  backend: BackendPlugin,
  method: string,
  path: string,
): PluginRoute | undefined {
  return backend.routes?.find((route) => route.method === method && route.path === path);
}
