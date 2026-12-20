import { Controller, Get } from '@nestjs/common';
import { PluginRegistryService } from '../registry/plugin-registry.service.ts';
import type { RegisteredPlugin } from '../registry/registered-plugin.ts';

@Controller('plugins')
export class PluginsController {
  constructor(private readonly registry: PluginRegistryService) {}

  @Get()
  findAll(): RegisteredPlugin[] {
    return this.registry.findAll();
  }
}
