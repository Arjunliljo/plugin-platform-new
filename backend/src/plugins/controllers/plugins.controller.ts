import { Controller, Get } from '@nestjs/common';
import { PluginRegistryService } from '../registry/plugin-registry.service.ts';
import { toPluginSummary } from '../registry/to-plugin-summary.ts';
import type { PluginSummary } from '@platform/contract';

@Controller('plugins')
export class PluginsController {
  constructor(private readonly registry: PluginRegistryService) {}

  @Get()
  findAll(): PluginSummary[] {
    return this.registry.findAll().map(toPluginSummary);
  }
}
