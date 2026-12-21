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
  // how often the start failed, see import-plugin.ts
  failedStarts: number;
  // see run-in-order.ts
  lastChange: Promise<unknown>;
}

// The code of a plugin, loaded into memory, and what the host gives it.
export interface RunningPlugin {
  backend: BackendPlugin;
  context: PluginContext;
}
