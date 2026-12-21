import { Module, type MiddlewareConsumer, type NestModule } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ErrorFilter } from './common/errors/error.filter.ts';
import { logRequest } from './common/logging/log-request.ts';
import { HealthModule } from './health/health.module.ts';
import { PluginsModule } from './plugins/plugins.module.ts';

@Module({
  imports: [HealthModule, PluginsModule],
  providers: [{ provide: APP_FILTER, useClass: ErrorFilter }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(logRequest).forRoutes('*path');
  }
}
