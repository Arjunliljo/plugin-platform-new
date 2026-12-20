import { Module } from '@nestjs/common';
import { HealthModule } from './health/health.module.ts';
import { PluginsModule } from './plugins/plugins.module.ts';

@Module({
  imports: [HealthModule, PluginsModule],
})
export class AppModule {}
