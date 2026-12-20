import { Injectable } from '@nestjs/common';
import type { PluginRequest } from '@platform/contract';
import { AppError } from '../../common/errors/app-error.ts';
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
    if (!running) {
      throw new AppError(409, 'PLUGIN_NOT_ENABLED', `The plugin "${pluginId}" is not enabled`);
    }

    const route = findRoute(running.backend, method, path);
    if (!route) {
      throw new AppError(404, 'ROUTE_NOT_FOUND', `"${pluginId}" has no route ${method} ${path}`);
    }

    return route.handler(request, running.context);
  }
}
