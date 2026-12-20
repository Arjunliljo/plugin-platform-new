import type { StoredRecord } from '@platform/contract';
import {
  InstalledPluginsRepository,
  type InstalledPluginRow,
} from '../../src/plugins/repositories/installed-plugins.repository.ts';
import { PluginRecordsRepository } from '../../src/plugins/repositories/plugin-records.repository.ts';

export class InMemoryInstalledPlugins extends InstalledPluginsRepository {
  readonly rows = new Map<string, InstalledPluginRow>();

  async findAll() {
    return [...this.rows.values()];
  }
  async insert(id: string, version: string) {
    this.rows.set(id, { id, version, enabled: false });
  }
  async setEnabled(id: string, enabled: boolean) {
    this.rows.get(id)!.enabled = enabled;
  }
  async setVersion(id: string, version: string) {
    this.rows.get(id)!.version = version;
  }
  async delete(id: string) {
    this.rows.delete(id);
  }
}

export class InMemoryPluginRecords extends PluginRecordsRepository {
  private readonly rows: { pluginId: string; collection: string; record: StoredRecord<object> }[] =
    [];

  async insert<T extends object>(pluginId: string, collection: string, data: T) {
    const record = { id: String(this.rows.length), data, createdAt: new Date().toISOString() };
    this.rows.unshift({ pluginId, collection, record });
    return record;
  }
  async findLatest<T extends object>(pluginId: string, collection: string, limit: number) {
    return this.rows
      .filter((row) => row.pluginId === pluginId && row.collection === collection)
      .slice(0, limit)
      .map((row) => row.record as StoredRecord<T>);
  }
}
