import { Module } from '@nestjs/common';
import { getEnv } from '../config/env.ts';
import { DatabaseModule } from '../database/database.module.ts';
import { EventBusService } from '../events/event-bus.service.ts';
import { PluginContextService } from './context/plugin-context.service.ts';
import { PluginGatewayController } from './controllers/plugin-gateway.controller.ts';
import { PluginsController } from './controllers/plugins.controller.ts';
import { PluginGatewayService } from './gateway/plugin-gateway.service.ts';
import { PluginActivatorService } from './lifecycle/plugin-activator.service.ts';
import { PluginLifecycleService } from './lifecycle/plugin-lifecycle.service.ts';
import { PluginStartupService } from './lifecycle/plugin-startup.service.ts';
import { PluginLoaderService } from './loader/plugin-loader.service.ts';
import { PluginRegistryService } from './registry/plugin-registry.service.ts';
import { InstalledPluginsRepository } from './repositories/installed-plugins.repository.ts';
import { PluginRecordsRepository } from './repositories/plugin-records.repository.ts';
import { PrismaInstalledPluginsRepository } from './repositories/prisma/prisma-installed-plugins.repository.ts';
import { PrismaPluginRecordsRepository } from './repositories/prisma/prisma-plugin-records.repository.ts';

@Module({
  imports: [DatabaseModule],
  controllers: [PluginsController, PluginGatewayController],
  providers: [
    EventBusService,
    PluginRegistryService,
    PluginContextService,
    PluginActivatorService,
    PluginLifecycleService,
    PluginStartupService,
    PluginGatewayService,
    {
      provide: PluginLoaderService,
      useFactory: () => new PluginLoaderService(getEnv().pluginsDir),
    },
    // Ports and adapters: only this file connects the services to Prisma.
    { provide: InstalledPluginsRepository, useClass: PrismaInstalledPluginsRepository },
    { provide: PluginRecordsRepository, useClass: PrismaPluginRecordsRepository },
  ],
  // for the health report and the seed
  exports: [PluginRegistryService, PluginLifecycleService, PluginGatewayService],
})
export class PluginsModule {}
