import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ErrorFilter } from './common/errors/error.filter.ts';
import { HealthModule } from './health/health.module.ts';
import { PluginsModule } from './plugins/plugins.module.ts';

@Module({
  imports: [HealthModule, PluginsModule],
  providers: [{ provide: APP_FILTER, useClass: ErrorFilter }],
})
export class AppModule {}
