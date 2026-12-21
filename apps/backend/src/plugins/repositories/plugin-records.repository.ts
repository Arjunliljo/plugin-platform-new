import type { StoredRecord } from '@platform/contract';

// Port. The adapter for PostgreSQL is in ./prisma, the tests use one in memory.
export abstract class PluginRecordsRepository {
  abstract insert<T extends object>(
    pluginId: string,
    collection: string,
    data: T,
  ): Promise<StoredRecord<T>>;

  // newest first
  abstract findLatest<T extends object>(
    pluginId: string,
    collection: string,
    limit: number,
  ): Promise<StoredRecord<T>[]>;
}
