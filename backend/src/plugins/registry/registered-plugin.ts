import type { PluginManifest, PluginStatus } from '@platform/contract';

export interface RegisteredPlugin {
  manifest: PluginManifest;
  status: PluginStatus;
  lastError: string | null;
}
