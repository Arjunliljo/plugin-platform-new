import { Logger } from '@nestjs/common';
import { PluginError } from '@platform/contract';
import { AppError } from '../../common/errors/app-error.ts';
import { getErrorMessage } from '../../common/errors/get-error-message.ts';
import type { RegisteredPlugin } from '../registry/registered-plugin.ts';
import { withTimeout } from './with-timeout.ts';

const PLUGIN_TIMEOUT_MS = 5000;
const logger = new Logger('Plugins');

// The host calls plugin code only through this function.
export async function runSafely<T>(
  plugin: RegisteredPlugin,
  task: string,
  work: () => Promise<T>,
): Promise<T> {
  try {
    return await withTimeout(work(), PLUGIN_TIMEOUT_MS);
  } catch (error) {
    // thrown by the plugin on purpose, e.g. for wrong input
    if (error instanceof PluginError) throw error;

    const { id } = plugin.manifest;
    plugin.lastError = `${task}: ${getErrorMessage(error)}`;
    logger.error(`[${id}] ${plugin.lastError}`);

    // thrown by the host, e.g. for a missing permission
    if (error instanceof AppError) throw error;
    throw new AppError(500, 'PLUGIN_FAILED', `The plugin "${id}" failed`);
  }
}
