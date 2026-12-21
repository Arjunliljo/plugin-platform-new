import { All, Controller, Param, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { PluginGatewayService } from '../gateway/plugin-gateway.service.ts';

// One controller for all plugins, because Nest can't add or remove controllers at runtime.
@Controller('ext')
export class PluginGatewayController {
  constructor(private readonly gateway: PluginGatewayService) {}

  @All(':pluginId/*path')
  async handle(
    @Param('pluginId') pluginId: string,
    @Param('path') path: string[],
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<unknown> {
    const { method, body, query } = request;
    const result = await this.gateway.handle(pluginId, method, `/${path.join('/')}`, {
      body,
      query,
    });
    response.status(method === 'POST' ? 201 : 200);
    return result;
  }
}
