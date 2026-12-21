export interface InstalledPluginRow {
  id: string;
  version: string;
  enabled: boolean;
}

// Port. The adapter for PostgreSQL comes next, the tests use one in memory.
export abstract class InstalledPluginsRepository {
  abstract findAll(): Promise<InstalledPluginRow[]>;
  abstract insert(id: string, version: string): Promise<void>;
  abstract setEnabled(id: string, enabled: boolean): Promise<void>;
  abstract setVersion(id: string, version: string): Promise<void>;
  abstract delete(id: string): Promise<void>;
}
