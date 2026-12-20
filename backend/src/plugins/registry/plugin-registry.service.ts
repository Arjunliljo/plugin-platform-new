import { Injectable } from '@nestjs/common';
import type { PluginManifest } from '@platform/contract';
import type { RegisteredPlugin } from './registered-plugin.ts';

// All plugins the host knows, and the state they are in.
@Injectable()
export class PluginRegistryService {
  private readonly plugins = new Map<string, RegisteredPlugin>();

  register(manifest: PluginManifest): RegisteredPlugin {
    const plugin: RegisteredPlugin = { manifest, status: 'available', lastError: null };
    this.plugins.set(manifest.id, plugin);
    return plugin;
  }

  findAll(): RegisteredPlugin[] {
    return [...this.plugins.values()];
  }

  find(id: string): RegisteredPlugin | undefined {
    return this.plugins.get(id);
  }
}
