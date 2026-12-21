import type { PluginSummary } from '@platform/contract';
import type { RegisteredPlugin } from './registered-plugin.ts';

export function toPluginSummary(plugin: RegisteredPlugin): PluginSummary {
  return { ...plugin.manifest, status: plugin.status, lastError: plugin.lastError };
}
