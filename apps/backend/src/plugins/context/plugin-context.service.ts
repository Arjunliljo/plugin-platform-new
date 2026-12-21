import { Injectable } from '@nestjs/common';
import type { PluginContext, PluginManifest } from '@platform/contract';
import { EventBusService } from '../../events/event-bus.service.ts';
import { PluginRecordsRepository } from '../repositories/plugin-records.repository.ts';
import { createPluginEvents } from './create-plugin-events.ts';
import { createPluginLogger } from './create-plugin-logger.ts';
import { createPluginStorage } from './create-plugin-storage.ts';

// Facade: everything a plugin can use from the host.
@Injectable()
export class PluginContextService {
  constructor(
    private readonly records: PluginRecordsRepository,
    private readonly eventBus: EventBusService,
  ) {}

  create(manifest: PluginManifest): PluginContext {
    return {
      storage: createPluginStorage(manifest, this.records),
      events: createPluginEvents(manifest, this.eventBus),
      logger: createPluginLogger(manifest),
    };
  }
}
