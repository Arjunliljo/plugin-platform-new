import { Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common';
import type { PluginSummary } from '@platform/contract';
import { PluginLifecycleService } from '../lifecycle/plugin-lifecycle.service.ts';
import { PluginStartupService } from '../lifecycle/plugin-startup.service.ts';
import { PluginRegistryService } from '../registry/plugin-registry.service.ts';
import { toPluginSummary } from '../registry/to-plugin-summary.ts';

@Controller('plugins')
export class PluginsController {
  constructor(
    private readonly registry: PluginRegistryService,
    private readonly lifecycle: PluginLifecycleService,
    private readonly startup: PluginStartupService,
  ) {}

  @Get()
  findAll(): PluginSummary[] {
    return this.registry.findAll().map(toPluginSummary);
  }

  // Looks for plugin folders that were added while the server runs. Answers with the new ones.
  @Post('scan')
  @HttpCode(200)
  async scan(): Promise<PluginSummary[]> {
    return (await this.startup.scan()).map(toPluginSummary);
  }

  @Post(':id/install')
  @HttpCode(200)
  async install(@Param('id') id: string): Promise<PluginSummary> {
    return toPluginSummary(await this.lifecycle.install(id));
  }

  @Post(':id/enable')
  @HttpCode(200)
  async enable(@Param('id') id: string): Promise<PluginSummary> {
    return toPluginSummary(await this.lifecycle.enable(id));
  }

  @Post(':id/disable')
  @HttpCode(200)
  async disable(@Param('id') id: string): Promise<PluginSummary> {
    return toPluginSummary(await this.lifecycle.disable(id));
  }

  @Delete(':id')
  async uninstall(@Param('id') id: string): Promise<PluginSummary> {
    return toPluginSummary(await this.lifecycle.uninstall(id));
  }
}
