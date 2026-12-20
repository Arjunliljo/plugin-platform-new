import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { HealthService, type HealthReport } from './health.service.ts';

@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  // A failed plugin is still a 200. With a 503, a load balancer would restart a server that works.
  @Get()
  async getHealth(@Res({ passthrough: true }) response: Response): Promise<HealthReport> {
    const report = await this.health.getReport();
    response.status(report.status === 'down' ? 503 : 200);
    return report;
  }
}
