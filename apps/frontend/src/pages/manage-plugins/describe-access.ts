import type { Permission, PluginSummary } from '@platform/contract';

const ABILITIES: Record<Permission, string> = {
  'storage:read': 'read its data',
  'storage:write': 'write its data',
  'events:publish': 'send events',
};

export function describeAccess({ permissions, subscribedEvents }: PluginSummary): string {
  const abilities = permissions.map((permission) => ABILITIES[permission]);
  const events = subscribedEvents.map((event) => `hear ${event}`);
  return [...abilities, ...events].join(', ') || 'nothing special';
}
