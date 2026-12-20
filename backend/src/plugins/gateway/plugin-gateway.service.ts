import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { PluginRequest } from '@platform/contract';
import { PluginRegistryService } from '../registry/plugin-registry.service.ts';
import { findRoute } from './find-route.ts';

@Injectable()
export class PluginGatewayService {
  constructor(private readonly registry: PluginRegistryService) {}

  async handle(
    pluginId: string,
    method: string,
    path: string,
    request: PluginRequest,
  ): Promise<unknown> {
    const { running } = this.registry.getOrThrow(pluginId);
    if (!running) throw new ConflictException(`The plugin "${pluginId}" is not enabled`);

    const route = findRoute(running.backend, method, path);
    if (!route) throw new NotFoundException(`"${pluginId}" has no route ${method} ${path}`);

    return route.handler(request, running.context);
  }
}
