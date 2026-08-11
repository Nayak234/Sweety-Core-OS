import { EventBus } from './EventBus';
import type { AIProviderAdapter, ProviderContext, ProviderHealth, ProviderRecord } from './types';

function offlineHealth(message: string): ProviderHealth {
  return {
    status: 'OFFLINE',
    message,
    checkedAt: Date.now(),
  };
}

export class ProviderManager {
  private providers = new Map<string, ProviderRecord>();

  constructor(private eventBus: EventBus) {}

  async register(adapter: AIProviderAdapter): Promise<ProviderRecord> {
    const record: ProviderRecord = {
      adapter,
      health: offlineHealth('Provider registered but not checked yet.'),
    };
    this.providers.set(adapter.id, record);
    await this.eventBus.publish({
      type: 'PROVIDER_REGISTERED',
      source: 'provider_manager',
      payload: { providerId: adapter.id },
    });
    return record;
  }

  get(providerId: string): ProviderRecord | undefined {
    return this.providers.get(providerId);
  }

  list(): ProviderRecord[] {
    return [...this.providers.values()].sort((left, right) => left.adapter.name.localeCompare(right.adapter.name));
  }

  async healthCheck(providerId: string, context?: ProviderContext): Promise<ProviderRecord> {
    const record = this.require(providerId);
    record.health = await record.adapter.healthCheck(context);
    await this.eventBus.publish({
      type: 'PROVIDER_HEALTH_UPDATED',
      source: 'provider_manager',
      payload: {
        providerId,
        status: record.health.status,
        message: record.health.message,
      },
    });
    return record;
  }

  async healthCheckAll(contextByProvider: Record<string, ProviderContext | undefined> = {}): Promise<ProviderRecord[]> {
    const results: ProviderRecord[] = [];
    for (const providerId of this.providers.keys()) {
      results.push(await this.healthCheck(providerId, contextByProvider[providerId]));
    }
    return results;
  }

  connectedProviders(): ProviderRecord[] {
    return this.list().filter((record) => record.health.status === 'CONNECTED');
  }

  private require(providerId: string): ProviderRecord {
    const record = this.providers.get(providerId);
    if (!record) {
      throw new Error(`Provider ${providerId} is not registered.`);
    }
    return record;
  }
}