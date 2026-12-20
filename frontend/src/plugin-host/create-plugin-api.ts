import type { PluginApi } from '@platform/contract';
import { request } from '../api/http.ts';

// Facade: a plugin page can only call the routes of its own plugin.
export function createPluginApi(pluginId: string): PluginApi {
  const baseUrl = `/api/ext/${pluginId}`;
  return {
    get: (path) => request('GET', `${baseUrl}${path}`),
    post: (path, body) => request('POST', `${baseUrl}${path}`, body),
  };
}
