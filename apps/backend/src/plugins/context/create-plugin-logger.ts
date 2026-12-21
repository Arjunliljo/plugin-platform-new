import { Logger } from '@nestjs/common';
import type { PluginLogger, PluginManifest } from '@platform/contract';

export function createPluginLogger(manifest: PluginManifest): PluginLogger {
  const logger = new Logger(`Plugin:${manifest.id}`);
  return {
    info: (message) => logger.log(message),
    error: (message) => logger.error(message),
  };
}
