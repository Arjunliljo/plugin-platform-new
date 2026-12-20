import type { ComponentType } from 'react';

// The default export of frontend/index.tsx
export type PluginPage = ComponentType<PluginPageProps>;

export interface PluginPageProps {
  api: PluginApi;
}

// Calls the routes of the plugin's own backend
export interface PluginApi {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body: object): Promise<T>;
}
