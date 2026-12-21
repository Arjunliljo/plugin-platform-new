import { Injectable } from '@nestjs/common';
import type { StoredRecord } from '@platform/contract';
import type { PluginRecord } from '../../../database/generated/client.ts';
import { PrismaService } from '../../../database/prisma.service.ts';
import { PluginRecordsRepository } from '../plugin-records.repository.ts';

@Injectable()
export class PrismaPluginRecordsRepository extends PluginRecordsRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async insert<T extends object>(
    pluginId: string,
    collection: string,
    data: T,
  ): Promise<StoredRecord<T>> {
    const row = await this.prisma.pluginRecord.create({ data: { pluginId, collection, data } });
    return toStoredRecord<T>(row);
  }

  async findLatest<T extends object>(
    pluginId: string,
    collection: string,
    limit: number,
  ): Promise<StoredRecord<T>[]> {
    const rows = await this.prisma.pluginRecord.findMany({
      where: { pluginId, collection },
      // The id is a uuid v7, which grows with time. It decides within the same millisecond.
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit,
    });
    return rows.map((row) => toStoredRecord<T>(row));
  }
}

function toStoredRecord<T>(row: PluginRecord): StoredRecord<T> {
  return { id: row.id, data: row.data as T, createdAt: row.createdAt.toISOString() };
}
