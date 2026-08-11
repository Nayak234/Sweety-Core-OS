import { EventBus } from './EventBus';
import type { AgentHealthReport, AgentRuntimeRecord, AgentStatus, CoreAgent } from './types';

function defaultHealth(status: AgentStatus): AgentHealthReport {
  return {
    status,
    summary: status === 'DISABLED' ? 'Agent disabled.' : 'Awaiting health check.',
    checkedAt: Date.now(),
  };
}

export class AgentRegistry {
  private agents = new Map<string, AgentRuntimeRecord>();

  constructor(private eventBus: EventBus) {}

  async register(agent: CoreAgent): Promise<AgentRuntimeRecord> {
    const enabled = agent.enabled ?? true;
    const record: AgentRuntimeRecord = {
      agent,
      enabled,
      status: enabled ? 'AVAILABLE' : 'DISABLED',
      health: defaultHealth(enabled ? 'AVAILABLE' : 'DISABLED'),
      updatedAt: Date.now(),
    };

    this.agents.set(agent.id, record);
    await this.eventBus.publish({
      type: 'AGENT_REGISTERED',
      source: 'agent_registry',
      payload: { agentId: agent.id, enabled },
    });
    return record;
  }

  get(agentId: string): AgentRuntimeRecord | undefined {
    return this.agents.get(agentId);
  }

  list(): AgentRuntimeRecord[] {
    return [...this.agents.values()].sort((left, right) => left.agent.name.localeCompare(right.agent.name));
  }

  async setEnabled(agentId: string, enabled: boolean): Promise<AgentRuntimeRecord> {
    const record = this.require(agentId);
    record.enabled = enabled;
    record.status = enabled ? 'AVAILABLE' : 'DISABLED';
    record.health = defaultHealth(record.status);
    record.currentTaskId = undefined;
    record.updatedAt = Date.now();
    await this.publishStatus(record, enabled ? 'Agent enabled.' : 'Agent disabled.');
    return record;
  }

  async updateHealth(agentId: string, health: AgentHealthReport, lastAction?: string): Promise<AgentRuntimeRecord> {
    const record = this.require(agentId);
    record.health = {
      ...health,
      checkedAt: health.checkedAt ?? Date.now(),
    };
    record.status = health.status;
    record.lastAction = lastAction ?? record.lastAction;
    record.updatedAt = Date.now();
    await this.publishStatus(record, health.summary);
    return record;
  }

  async startTask(agentId: string, taskId: string, action: string): Promise<AgentRuntimeRecord> {
    const record = this.require(agentId);
    record.currentTaskId = taskId;
    record.status = 'BUSY';
    record.lastAction = action;
    record.updatedAt = Date.now();
    await this.publishStatus(record, action);
    return record;
  }

  async finishTask(agentId: string, action = 'Task completed.'): Promise<AgentRuntimeRecord> {
    const record = this.require(agentId);
    record.currentTaskId = undefined;
    record.status = record.enabled ? 'AVAILABLE' : 'DISABLED';
    record.lastAction = action;
    record.updatedAt = Date.now();
    await this.publishStatus(record, action);
    return record;
  }

  async runHealthChecks(): Promise<AgentRuntimeRecord[]> {
    const records = this.list();
    for (const record of records) {
      if (!record.enabled) {
        continue;
      }
      if (!record.agent.healthCheck) {
        await this.updateHealth(record.agent.id, defaultHealth('AVAILABLE'), 'No health check defined.');
        continue;
      }
      const health = await record.agent.healthCheck();
      await this.updateHealth(record.agent.id, health);
    }
    return this.list();
  }

  private require(agentId: string): AgentRuntimeRecord {
    const record = this.agents.get(agentId);
    if (!record) {
      throw new Error(`Agent ${agentId} is not registered.`);
    }
    return record;
  }

  private async publishStatus(record: AgentRuntimeRecord, summary: string): Promise<void> {
    await this.eventBus.publish({
      type: 'AGENT_STATUS_CHANGED',
      source: 'agent_registry',
      payload: {
        agentId: record.agent.id,
        status: record.status,
        summary,
        currentTaskId: record.currentTaskId,
      },
    });
  }
}