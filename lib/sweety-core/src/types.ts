export type EventSource =
  | 'runtime'
  | 'assistant'
  | 'planner'
  | 'agent_registry'
  | 'task_engine'
  | 'provider_manager'
  | 'permission_engine'
  | 'diagnostics'
  | 'voice'
  | 'ui'
  | string;

export type SweetyEventType =
  | 'VOICE_WAKE_DETECTED'
  | 'VOICE_VERIFIED'
  | 'COMMAND_RECEIVED'
  | 'TASK_CREATED'
  | 'TASK_STARTED'
  | 'TASK_UPDATED'
  | 'TASK_COMPLETED'
  | 'TASK_FAILED'
  | 'TASK_CANCELLED'
  | 'AGENT_REGISTERED'
  | 'AGENT_SELECTED'
  | 'AGENT_STATUS_CHANGED'
  | 'AGENT_ERROR'
  | 'PERMISSION_REQUIRED'
  | 'PERMISSION_GRANTED'
  | 'PERMISSION_DENIED'
  | 'PROVIDER_REGISTERED'
  | 'PROVIDER_HEALTH_UPDATED'
  | 'DIAGNOSTIC_RECORDED'
  | 'SYSTEM_NOTIFICATION'
  | string;

export interface SweetyEvent<TPayload = Record<string, unknown>> {
  id: string;
  type: SweetyEventType;
  timestamp: number;
  source: EventSource;
  sessionId?: string;
  taskId?: string;
  payload: TPayload;
}

export interface PublishEventInput<TPayload = Record<string, unknown>> {
  type: SweetyEventType;
  source: EventSource;
  sessionId?: string;
  taskId?: string;
  payload?: TPayload;
}

export type TaskState =
  | 'CREATED'
  | 'PLANNING'
  | 'WAITING_FOR_PERMISSION'
  | 'EXECUTING'
  | 'WAITING_FOR_AGENT'
  | 'RECOVERING'
  | 'VERIFYING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export interface TaskTimelineEntry {
  timestamp: number;
  state: TaskState;
  message: string;
}

export interface RuntimeTask {
  id: string;
  title: string;
  intent: string;
  requestedBy: string;
  createdAt: number;
  updatedAt: number;
  state: TaskState;
  assignedAgents: string[];
  permissionRequestId?: string;
  lastError?: string;
  metadata: Record<string, unknown>;
  timeline: TaskTimelineEntry[];
}

export interface CreateTaskInput {
  title: string;
  intent: string;
  requestedBy: string;
  metadata?: Record<string, unknown>;
}

export type AgentStatus =
  | 'RUNNING'
  | 'AVAILABLE'
  | 'BUSY'
  | 'PAUSED'
  | 'REQUIRES_PERMISSION'
  | 'REQUIRES_CONFIGURATION'
  | 'ERROR'
  | 'OFFLINE'
  | 'DISABLED';

export interface AgentCapability {
  id: string;
  description: string;
}

export interface AgentHealthReport {
  status: AgentStatus;
  summary: string;
  details?: string[];
  checkedAt?: number;
}

export interface CoreAgent {
  id: string;
  name: string;
  description: string;
  category: string;
  capabilities: AgentCapability[];
  dependencies?: string[];
  permissions?: string[];
  enabled?: boolean;
  healthCheck?: () => Promise<AgentHealthReport> | AgentHealthReport;
}

export interface AgentRuntimeRecord {
  agent: CoreAgent;
  enabled: boolean;
  status: AgentStatus;
  health: AgentHealthReport;
  currentTaskId?: string;
  lastAction?: string;
  updatedAt: number;
}

export type PermissionMode = 'ALWAYS_ASK' | 'ASK_FOR_SENSITIVE_ACTIONS' | 'TRUSTED_ACTION';
export type PermissionRisk = 'safe' | 'sensitive' | 'dangerous';

export interface PermissionRequest {
  action: string;
  agentId: string;
  tool: string;
  risk: PermissionRisk;
  source: 'voice' | 'text' | 'ui' | string;
  sessionTrusted?: boolean;
}

export interface PermissionProfile {
  mode: PermissionMode;
  allowedTools?: string[];
  blockedTools?: string[];
}

export interface PermissionDecision {
  allowed: boolean;
  requiresConfirmation: boolean;
  reason: string;
  auditLabel: string;
}

export type ProviderStatus = 'CONNECTED' | 'REQUIRES_CONFIGURATION' | 'ERROR' | 'OFFLINE';

export interface ProviderHealth {
  status: ProviderStatus;
  message: string;
  latencyMs?: number;
  checkedAt: number;
}

export interface ProviderCapabilities {
  chat: boolean;
  streaming: boolean;
  toolCalling: boolean;
  structuredOutput: boolean;
  vision: boolean;
}

export interface ProviderContext {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
}

export interface AIProviderAdapter {
  id: string;
  name: string;
  capabilities: ProviderCapabilities;
  healthCheck(context?: ProviderContext): Promise<ProviderHealth> | ProviderHealth;
}

export interface ProviderRecord {
  adapter: AIProviderAdapter;
  health: ProviderHealth;
}

export type DiagnosticSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type RecoveryStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'RECOVERED' | 'BLOCKED';

export interface DiagnosticFinding {
  code: string;
  cause: string;
  severity: DiagnosticSeverity;
  affectedModule: string;
  suggestedFix: string;
  autoFixAvailable: boolean;
  recoveryStatus: RecoveryStatus;
}

export interface RuntimeSnapshot {
  tasks: RuntimeTask[];
  agents: AgentRuntimeRecord[];
  providers: ProviderRecord[];
}