import type { PluginManifest } from './manifest.ts';

// available = the folder exists, but it is not installed
// failed = it is enabled, but could not start
export type PluginStatus = 'available' | 'disabled' | 'enabled' | 'failed';

export interface PluginSummary extends PluginManifest {
  status: PluginStatus;
  lastError: string | null;
}

export interface ErrorBody {
  error: {
    code: string;
    message: string;
  };
}
