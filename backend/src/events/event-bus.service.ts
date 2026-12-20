import { Injectable } from '@nestjs/common';
import type { PluginEvent } from '@platform/contract';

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
    await Promise.allSettled(interested.map((item) => item.listener(event)));
  }
}
