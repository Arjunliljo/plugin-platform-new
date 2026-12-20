// The default export of backend/index.ts
export interface BackendPlugin {
  routes?: PluginRoute[];
  // Key: the event name. It must also be in "subscribedEvents" in the manifest.
  eventHandlers?: Record<string, EventHandler>;
}

export interface PluginRoute {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  // for example "/notes" for /api/ext/notes/notes
  path: string;
  handler: RouteHandler;
}

export interface PluginRequest {
  body: unknown;
  query: Record<string, unknown>;
}

export interface PluginEvent {
  name: string;
  // id of the plugin that sent it, set by the host
  source: string;
  payload: unknown;
  occurredAt: string;
}

export type RouteHandler = (request: PluginRequest, context: PluginContext) => Promise<unknown>;
export type EventHandler = (event: PluginEvent, context: PluginContext) => Promise<void>;

// Everything a plugin gets from the host
export interface PluginContext {
  storage: PluginStorage;
  events: PluginEvents;
  logger: PluginLogger;
}

export interface PluginStorage {
  // needs "storage:write"
  insert<T extends object>(collection: string, data: T): Promise<StoredRecord<T>>;
  // needs "storage:read", newest first
  list<T extends object>(collection: string, limit: number): Promise<StoredRecord<T>[]>;
}

export interface StoredRecord<T> {
  id: string;
  data: T;
  createdAt: string;
}

export interface PluginEvents {
  // needs "events:publish"
  publish(name: string, payload: object): Promise<void>;
}

export interface PluginLogger {
  info(message: string): void;
  error(message: string): void;
}
