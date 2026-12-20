import { resolve } from 'node:path';
import { Module } from '@nestjs/common';
import { PluginsController } from './controllers/plugins.controller.ts';
import { PluginStartupService } from './lifecycle/plugin-startup.service.ts';
import { PluginLoaderService } from './loader/plugin-loader.service.ts';
import { PluginRegistryService } from './registry/plugin-registry.service.ts';

@Module({
  controllers: [PluginsController],
  providers: [
    PluginRegistryService,
    PluginStartupService,
    {
      provide: PluginLoaderService,
      useFactory: () => new PluginLoaderService(resolve('../plugins')),
    },
  ],
})
export class PluginsModule {}
