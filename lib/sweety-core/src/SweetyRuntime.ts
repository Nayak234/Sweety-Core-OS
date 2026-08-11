import { AgentRegistry } from './AgentRegistry';
import { DiagnosticsEngine } from './DiagnosticsEngine';
import { EventBus } from './EventBus';
import { PermissionEngine } from './PermissionEngine';
import { ProviderManager } from './ProviderManager';
import { TaskEngine } from './TaskEngine';
import type { PermissionProfile, RuntimeSnapshot } from './types';

export class SweetyRuntime {
  readonly eventBus: EventBus;
  readonly taskEngine: TaskEngine;
  readonly agentRegistry: AgentRegistry;
  readonly permissionEngine: PermissionEngine;
  readonly providerManager: ProviderManager;
  readonly diagnostics: DiagnosticsEngine;

  constructor(public readonly permissionProfile: PermissionProfile = { mode: 'ASK_FOR_SENSITIVE_ACTIONS' }) {
    this.eventBus = new EventBus();
    this.taskEngine = new TaskEngine(this.eventBus);
    this.agentRegistry = new AgentRegistry(this.eventBus);
    this.permissionEngine = new PermissionEngine();
    this.providerManager = new ProviderManager(this.eventBus);
    this.diagnostics = new DiagnosticsEngine(this.eventBus);
  }

  snapshot(): RuntimeSnapshot {
    return {
      tasks: this.taskEngine.listTasks(),
      agents: this.agentRegistry.list(),
      providers: this.providerManager.list(),
    };
  }
}