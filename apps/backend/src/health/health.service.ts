import { Injectable } from '@nestjs/common';
import type { PluginStatus } from '@platform/contract';
import { PrismaService } from '../database/prisma.service.ts';
import { PluginRegistryService } from '../plugins/registry/plugin-registry.service.ts';

export interface HealthReport {
  // degraded: the server works, but a plugin could not start
  status: 'ok' | 'degraded' | 'down';
  database: 'up' | 'down';
  plugins: { id: string; version: string; status: PluginStatus; lastError: string | null }[];
}

@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly registry: PluginRegistryService,
  ) {}

  async getReport(): Promise<HealthReport> {
    const database = await this.checkDatabase();
    const plugins = this.getPluginStates();
    return { status: this.getOverallStatus(database, plugins), database, plugins };
  }

  private async checkDatabase(): Promise<HealthReport['database']> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return 'up';
    } catch {
      return 'down';
    }
  }

  private getPluginStates(): HealthReport['plugins'] {
    return this.registry.findAll().map((plugin) => ({
      id: plugin.manifest.id,
      version: plugin.manifest.version,
      status: plugin.status,
      lastError: plugin.lastError,
    }));
  }

  private getOverallStatus(
    database: HealthReport['database'],
    plugins: HealthReport['plugins'],
  ): HealthReport['status'] {
    if (database === 'down') return 'down';
    return plugins.some((plugin) => plugin.status === 'failed') ? 'degraded' : 'ok';
  }
}
