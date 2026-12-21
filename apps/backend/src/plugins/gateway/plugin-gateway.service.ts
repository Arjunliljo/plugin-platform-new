import { Injectable } from '@nestjs/common';
import type { PluginRequest } from '@platform/contract';
import { AppError } from '../../common/errors/app-error.ts';
import { runSafely } from '../isolation/run-safely.ts';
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
    const plugin = this.registry.getOrThrow(pluginId);
    const { running } = plugin;
    if (!running) {
      throw new AppError(409, 'PLUGIN_NOT_ENABLED', `The plugin "${pluginId}" is not enabled`);
    }

    const route = findRoute(running.backend, method, path);
    if (!route) {
      throw new AppError(404, 'ROUTE_NOT_FOUND', `"${pluginId}" has no route ${method} ${path}`);
    }

    return runSafely(plugin, `${method} ${path}`, () => route.handler(request, running.context));
  }
}
