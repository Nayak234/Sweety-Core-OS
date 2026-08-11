import type { PublishEventInput, SweetyEvent, SweetyEventType } from './types';

type EventListener = (event: SweetyEvent) => void | Promise<void>;

function createEventId(): string {
  return `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export class EventBus {
  private listeners = new Map<SweetyEventType, Set<EventListener>>();
  private wildcardListeners = new Set<EventListener>();
  private history: SweetyEvent[] = [];

  subscribe(type: SweetyEventType, listener: EventListener): () => void {
    const bucket = this.listeners.get(type) ?? new Set<EventListener>();
    bucket.add(listener);
    this.listeners.set(type, bucket);
    return () => bucket.delete(listener);
  }

  subscribeAll(listener: EventListener): () => void {
    this.wildcardListeners.add(listener);
    return () => this.wildcardListeners.delete(listener);
  }

  async publish<TPayload extends Record<string, unknown> = Record<string, unknown>>(
    input: PublishEventInput<TPayload>
  ): Promise<SweetyEvent<TPayload>> {
    const event: SweetyEvent<TPayload> = {
      id: createEventId(),
      type: input.type,
      timestamp: Date.now(),
      source: input.source,
      sessionId: input.sessionId,
      taskId: input.taskId,
      payload: (input.payload ?? {}) as TPayload,
    };

    this.history.push(event as SweetyEvent);

    const listeners = [...(this.listeners.get(input.type) ?? []), ...this.wildcardListeners];
    for (const listener of listeners) {
      await listener(event as SweetyEvent);
    }

    return event;
  }

  recent(limit = 50, type?: SweetyEventType): SweetyEvent[] {
    const entries = type ? this.history.filter((event) => event.type === type) : this.history;
    return entries.slice(-limit);
  }

  clearHistory(): void {
    this.history = [];
  }
}