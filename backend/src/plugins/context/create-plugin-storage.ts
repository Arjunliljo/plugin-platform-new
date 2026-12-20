import type { PluginManifest, PluginStorage } from '@platform/contract';
import type { PluginRecordsRepository } from '../repositories/plugin-records.repository.ts';
import { checkPermission } from './check-permission.ts';

// The plugin id is added here, so a plugin can only reach its own records.
export function createPluginStorage(
  manifest: PluginManifest,
  records: PluginRecordsRepository,
): PluginStorage {
  return {
    async insert(collection, data) {
      checkPermission(manifest, 'storage:write');
      return records.insert(manifest.id, collection, data);
    },
    async list(collection, limit) {
      checkPermission(manifest, 'storage:read');
      return records.findLatest(manifest.id, collection, limit);
    },
  };
}
