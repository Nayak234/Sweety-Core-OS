import { EventBus } from './EventBus';
import type { DiagnosticFinding, RuntimeSnapshot } from './types';

export interface DiagnosticsCheck {
  id: string;
  run(snapshot: RuntimeSnapshot): Promise<DiagnosticFinding[]> | DiagnosticFinding[];
}

export class DiagnosticsEngine {
  private checks = new Map<string, DiagnosticsCheck>();

  constructor(private eventBus: EventBus) {}

  registerCheck(check: DiagnosticsCheck): void {
    this.checks.set(check.id, check);
  }

  async collect(snapshot: RuntimeSnapshot): Promise<DiagnosticFinding[]> {
    const findings: DiagnosticFinding[] = [];

    for (const agent of snapshot.agents) {
      if (agent.status === 'ERROR' || agent.status === 'OFFLINE') {
        findings.push({
          code: `AGENT_${agent.agent.id.toUpperCase()}_${agent.status}`,
          cause: agent.health.summary,
          severity: agent.status === 'ERROR' ? 'HIGH' : 'MEDIUM',
          affectedModule: `agent:${agent.agent.id}`,
          suggestedFix: 'Run the agent health check and inspect dependency/configuration requirements.',
          autoFixAvailable: false,
          recoveryStatus: 'NOT_STARTED',
        });
      }
    }

    for (const provider of snapshot.providers) {
      if (provider.health.status !== 'CONNECTED') {
        findings.push({
          code: `PROVIDER_${provider.adapter.id.toUpperCase()}_${provider.health.status}`,
          cause: provider.health.message,
          severity: provider.health.status === 'ERROR' ? 'HIGH' : 'MEDIUM',
          affectedModule: `provider:${provider.adapter.id}`,
          suggestedFix: 'Configure credentials or bring the provider endpoint online.',
          autoFixAvailable: false,
          recoveryStatus: 'NOT_STARTED',
        });
      }
    }

    for (const task of snapshot.tasks) {
      if (task.state === 'FAILED') {
        findings.push({
          code: `TASK_${task.id.toUpperCase()}_FAILED`,
          cause: task.lastError ?? 'Task failed without a recorded error message.',
          severity: 'HIGH',
          affectedModule: `task:${task.id}`,
          suggestedFix: 'Inspect task timeline and retry the workflow from the last stable step.',
          autoFixAvailable: false,
          recoveryStatus: 'NOT_STARTED',
        });
      }
    }

    for (const check of this.checks.values()) {
      findings.push(...(await check.run(snapshot)));
    }

    for (const finding of findings) {
      await this.eventBus.publish({
        type: 'DIAGNOSTIC_RECORDED',
        source: 'diagnostics',
        payload: { code: finding.code, affectedModule: finding.affectedModule, severity: finding.severity },
      });
    }

    return findings;
  }
}