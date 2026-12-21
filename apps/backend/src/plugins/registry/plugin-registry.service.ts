import { Injectable } from '@nestjs/common';
import type { PluginManifest } from '@platform/contract';
import { AppError } from '../../common/errors/app-error.ts';
import type { RegisteredPlugin } from './registered-plugin.ts';

// All plugins the host knows, and the state they are in.
@Injectable()
export class PluginRegistryService {
  private readonly plugins = new Map<string, RegisteredPlugin>();

  register(manifest: PluginManifest): RegisteredPlugin {
    const plugin: RegisteredPlugin = {
      manifest,
      status: 'available',
      lastError: null,
      running: null,
      failedStarts: 0,
      lastChange: Promise.resolve(),
    };
    this.plugins.set(manifest.id, plugin);
    return plugin;
  }

  findAll(): RegisteredPlugin[] {
    return [...this.plugins.values()];
  }

  find(id: string): RegisteredPlugin | undefined {
    return this.plugins.get(id);
  }

  getOrThrow(id: string): RegisteredPlugin {
    const plugin = this.find(id);
    if (!plugin) throw new AppError(404, 'PLUGIN_NOT_FOUND', `There is no plugin "${id}"`);
    return plugin;
  }
}
