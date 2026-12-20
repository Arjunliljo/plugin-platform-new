export type Permission = 'storage:read' | 'storage:write' | 'events:publish';

// manifest.json of a plugin
export interface PluginManifest {
  // version of the contract, checked before the plugin starts
  manifestVersion: number;
  // same as the folder name
  id: string;
  name: string;
  description: string;
  // version of the plugin itself
  version: string;
  backendEntry: string;
  frontendEntry: string;
  permissions: Permission[];
  subscribedEvents: string[];
}
