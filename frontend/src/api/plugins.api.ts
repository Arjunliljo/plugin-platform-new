import type { PluginSummary } from '@platform/contract';
import { request } from './http.ts';

export function fetchPlugins(): Promise<PluginSummary[]> {
  return request('GET', '/api/plugins');
}

export function installPlugin(id: string): Promise<PluginSummary> {
  return request('POST', `/api/plugins/${id}/install`);
}

export function enablePlugin(id: string): Promise<PluginSummary> {
  return request('POST', `/api/plugins/${id}/enable`);
}

export function disablePlugin(id: string): Promise<PluginSummary> {
  return request('POST', `/api/plugins/${id}/disable`);
}

export function uninstallPlugin(id: string): Promise<PluginSummary> {
  return request('DELETE', `/api/plugins/${id}`);
}
