import type {
  BackendPlugin,
  PluginContext,
  PluginManifest,
  PluginStatus,
} from '@platform/contract';

export interface RegisteredPlugin {
  manifest: PluginManifest;
  status: PluginStatus;
  lastError: string | null;
  // null while the plugin is not enabled
  running: RunningPlugin | null;
}

// The code of a plugin, loaded into memory, and what the host gives it.
export interface RunningPlugin {
  backend: BackendPlugin;
  context: PluginContext;
}
