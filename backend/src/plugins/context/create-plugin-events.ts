import type { PluginEvents, PluginManifest } from '@platform/contract';
import type { EventBusService } from '../../events/event-bus.service.ts';
import { checkPermission } from './check-permission.ts';

export function createPluginEvents(
  manifest: PluginManifest,
  eventBus: EventBusService,
): PluginEvents {
  return {
    async publish(name, payload) {
      checkPermission(manifest, 'events:publish');
      await eventBus.publish({
        name,
        source: manifest.id, // set by the host, so a plugin can't pretend to be another one
        payload,
        occurredAt: new Date().toISOString(),
      });
    },
  };
}
