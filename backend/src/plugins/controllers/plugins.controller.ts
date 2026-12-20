import { Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common';
import type { PluginSummary } from '@platform/contract';
import { PluginLifecycleService } from '../lifecycle/plugin-lifecycle.service.ts';
import { PluginRegistryService } from '../registry/plugin-registry.service.ts';
import { toPluginSummary } from '../registry/to-plugin-summary.ts';

@Controller('plugins')
export class PluginsController {
  constructor(
    private readonly registry: PluginRegistryService,
    private readonly lifecycle: PluginLifecycleService,
  ) {}

  @Get()
  findAll(): PluginSummary[] {
    return this.registry.findAll().map(toPluginSummary);
  }

  @Post(':id/install')
  @HttpCode(200)
  async install(@Param('id') id: string): Promise<PluginSummary> {
    return toPluginSummary(await this.lifecycle.install(id));
  }

  @Delete(':id')
  async uninstall(@Param('id') id: string): Promise<PluginSummary> {
    return toPluginSummary(await this.lifecycle.uninstall(id));
  }
}
