import type { PluginSummary } from '@platform/contract';
import { request } from './http.ts';

export function fetchPlugins(): Promise<PluginSummary[]> {
  return request('GET', '/api/plugins');
}
