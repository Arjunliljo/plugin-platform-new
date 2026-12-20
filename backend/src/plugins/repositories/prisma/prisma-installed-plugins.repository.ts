import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.ts';
import {
  InstalledPluginsRepository,
  type InstalledPluginRow,
} from '../installed-plugins.repository.ts';

@Injectable()
export class PrismaInstalledPluginsRepository extends InstalledPluginsRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async findAll(): Promise<InstalledPluginRow[]> {
    return this.prisma.installedPlugin.findMany();
  }

  async insert(id: string, version: string): Promise<void> {
    await this.prisma.installedPlugin.create({ data: { id, version } });
  }

  async setEnabled(id: string, enabled: boolean): Promise<void> {
    await this.prisma.installedPlugin.update({ where: { id }, data: { enabled } });
  }

  async setVersion(id: string, version: string): Promise<void> {
    await this.prisma.installedPlugin.update({ where: { id }, data: { version } });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.installedPlugin.delete({ where: { id } });
  }
}
