import { Injectable } from '@nestjs/common';
import type { PluginEvent } from '@platform/contract';
import { withTimeout } from '../plugins/isolation/with-timeout.ts';

// The publisher waits for its listeners, but not longer than this. It is much shorter than the time
// a plugin has for a request. Otherwise a listener that hangs would make the publisher fail.
const MAX_WAIT_MS = 1000;

type Listener = (event: PluginEvent) => Promise<void>;

interface Subscription {
  eventName: string;
  subscriberId: string;
  listener: Listener;
}

// Observer pattern: the publisher knows the event name, but not who listens.
@Injectable()
export class EventBusService {
  private subscriptions: Subscription[] = [];

  subscribe(eventName: string, subscriberId: string, listener: Listener): void {
    this.subscriptions.push({ eventName, subscriberId, listener });
  }

  unsubscribeAll(subscriberId: string): void {
    this.subscriptions = this.subscriptions.filter((item) => item.subscriberId !== subscriberId);
  }

  async publish(event: PluginEvent): Promise<void> {
    const interested = this.subscriptions.filter((item) => item.eventName === event.name);
    // allSettled, because one failing listener must not stop the others.
    const allDone = Promise.allSettled(interested.map((item) => item.listener(event)));
    // A slow listener is not stopped. It goes on while the publisher already has its answer.
    await withTimeout(allDone, MAX_WAIT_MS).catch(() => undefined);
  }
}
