import { Injectable, type OnModuleInit } from '@nestjs/common';
import { PluginLoaderService } from '../loader/plugin-loader.service.ts';
import { PluginRegistryService } from '../registry/plugin-registry.service.ts';

@Injectable()
export class PluginStartupService implements OnModuleInit {
  constructor(
    private readonly loader: PluginLoaderService,
    private readonly registry: PluginRegistryService
  ) {}

  // Nest calls this once, when the server starts.
  async onModuleInit(): Promise<void> {
    const manifests = await this.loader.loadManifests();
    for (const manifest of manifests) this.registry.register(manifest);
  }
}
