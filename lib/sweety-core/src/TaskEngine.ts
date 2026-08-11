import { EventBus } from './EventBus';
import type { CreateTaskInput, RuntimeTask, TaskState } from './types';

function createTaskId(): string {
  return `task_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function createTimelineEntry(state: TaskState, message: string) {
  return {
    timestamp: Date.now(),
    state,
    message,
  };
}

export class TaskEngine {
  private tasks = new Map<string, RuntimeTask>();

  constructor(private eventBus: EventBus) {}

  async createTask(input: CreateTaskInput): Promise<RuntimeTask> {
    const now = Date.now();
    const task: RuntimeTask = {
      id: createTaskId(),
      title: input.title,
      intent: input.intent,
      requestedBy: input.requestedBy,
      createdAt: now,
      updatedAt: now,
      state: 'CREATED',
      assignedAgents: [],
      metadata: { ...(input.metadata ?? {}) },
      timeline: [createTimelineEntry('CREATED', 'Task created.')],
    };

    this.tasks.set(task.id, task);
    await this.eventBus.publish({
      type: 'TASK_CREATED',
      source: 'task_engine',
      taskId: task.id,
      payload: { taskId: task.id, title: task.title, state: task.state },
    });
    return task;
  }

  getTask(taskId: string): RuntimeTask | undefined {
    return this.tasks.get(taskId);
  }

  listTasks(): RuntimeTask[] {
    return [...this.tasks.values()].sort((left, right) => left.createdAt - right.createdAt);
  }

  async transitionTask(taskId: string, state: TaskState, message: string): Promise<RuntimeTask> {
    const task = this.requireTask(taskId);
    task.state = state;
    task.updatedAt = Date.now();
    task.timeline.push(createTimelineEntry(state, message));

    await this.eventBus.publish({
      type:
        state === 'COMPLETED'
          ? 'TASK_COMPLETED'
          : state === 'FAILED'
          ? 'TASK_FAILED'
          : state === 'CANCELLED'
          ? 'TASK_CANCELLED'
          : state === 'EXECUTING'
          ? 'TASK_STARTED'
          : 'TASK_UPDATED',
      source: 'task_engine',
      taskId,
      payload: { taskId, state, message },
    });

    return task;
  }

  async assignAgent(taskId: string, agentId: string): Promise<RuntimeTask> {
    const task = this.requireTask(taskId);
    if (!task.assignedAgents.includes(agentId)) {
      task.assignedAgents.push(agentId);
    }
    task.updatedAt = Date.now();
    task.timeline.push(createTimelineEntry(task.state, `Assigned agent ${agentId}.`));

    await this.eventBus.publish({
      type: 'AGENT_SELECTED',
      source: 'task_engine',
      taskId,
      payload: { taskId, agentId },
    });

    return task;
  }

  async markFailed(taskId: string, error: string): Promise<RuntimeTask> {
    const task = this.requireTask(taskId);
    task.lastError = error;
    return this.transitionTask(taskId, 'FAILED', error);
  }

  async cancelTask(taskId: string, message = 'Task cancelled.'): Promise<RuntimeTask> {
    return this.transitionTask(taskId, 'CANCELLED', message);
  }

  private requireTask(taskId: string): RuntimeTask {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`Task ${taskId} does not exist.`);
    }
    return task;
  }
}