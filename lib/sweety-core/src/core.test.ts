import { describe, expect, test } from 'vitest';
import { SweetyRuntime } from './SweetyRuntime';
import type { AIProviderAdapter, CoreAgent } from './types';

describe('SweetyRuntime', () => {
  test('publishes task lifecycle events through the event bus', async () => {
    const runtime = new SweetyRuntime();
    const seen: string[] = [];
    runtime.eventBus.subscribeAll((event) => {
      seen.push(event.type);
    });

    const task = await runtime.taskEngine.createTask({
      title: 'Open Chrome',
      intent: 'Open Chrome',
      requestedBy: 'boss',
    });

    await runtime.taskEngine.transitionTask(task.id, 'EXECUTING', 'Starting task.');
    await runtime.taskEngine.transitionTask(task.id, 'COMPLETED', 'Done.');

    expect(seen).toEqual(['TASK_CREATED', 'TASK_STARTED', 'TASK_COMPLETED']);
  });

  test('tracks agent health and busy state in the registry', async () => {
    const runtime = new SweetyRuntime();
    const planner: CoreAgent = {
      id: 'planner',
      name: 'Planner',
      description: 'Task decomposition agent',
      category: 'core',
      capabilities: [{ id: 'plan', description: 'Break down work into steps.' }],
      healthCheck: () => ({
        status: 'RUNNING',
        summary: 'Planner ready.',
      }),
    };

    await runtime.agentRegistry.register(planner);
    await runtime.agentRegistry.runHealthChecks();
    await runtime.agentRegistry.startTask('planner', 'task_123', 'Planning website build.');

    const record = runtime.agentRegistry.get('planner');
    expect(record?.health.status).toBe('RUNNING');
    expect(record?.status).toBe('BUSY');
    expect(record?.currentTaskId).toBe('task_123');
  });

  test('evaluates permission policies with sensitive and dangerous actions', () => {
    const runtime = new SweetyRuntime({ mode: 'ASK_FOR_SENSITIVE_ACTIONS' });

    const safeDecision = runtime.permissionEngine.evaluate(
      {
        action: 'Search the web',
        agentId: 'browser',
        tool: 'browser.search',
        risk: 'safe',
        source: 'voice',
      },
      runtime.permissionProfile
    );

    const sensitiveDecision = runtime.permissionEngine.evaluate(
      {
        action: 'Send WhatsApp message',
        agentId: 'whatsapp',
        tool: 'whatsapp.send',
        risk: 'sensitive',
        source: 'voice',
      },
      runtime.permissionProfile
    );

    expect(safeDecision.allowed).toBe(true);
    expect(sensitiveDecision.requiresConfirmation).toBe(true);
  });

  test('records provider health based on adapter checks', async () => {
    const runtime = new SweetyRuntime();
    const openAi: AIProviderAdapter = {
      id: 'openai',
      name: 'OpenAI',
      capabilities: {
        chat: true,
        streaming: true,
        toolCalling: true,
        structuredOutput: true,
        vision: true,
      },
      healthCheck: (context) => ({
        status: context?.apiKey ? 'CONNECTED' : 'REQUIRES_CONFIGURATION',
        message: context?.apiKey ? 'API key accepted.' : 'Missing API key.',
        checkedAt: Date.now(),
      }),
    };

    await runtime.providerManager.register(openAi);
    const checked = await runtime.providerManager.healthCheck('openai', { apiKey: '' });

    expect(checked.health.status).toBe('REQUIRES_CONFIGURATION');
  });

  test('collects diagnostics from failed tasks and unhealthy providers', async () => {
    const runtime = new SweetyRuntime();
    await runtime.providerManager.register({
      id: 'ollama',
      name: 'Ollama',
      capabilities: {
        chat: true,
        streaming: true,
        toolCalling: false,
        structuredOutput: false,
        vision: false,
      },
      healthCheck: () => ({
        status: 'OFFLINE',
        message: 'Local model endpoint is unavailable.',
        checkedAt: Date.now(),
      }),
    });
    await runtime.providerManager.healthCheckAll();

    const task = await runtime.taskEngine.createTask({
      title: 'Build website',
      intent: 'Build website',
      requestedBy: 'boss',
    });
    await runtime.taskEngine.markFailed(task.id, 'Browser agent was unavailable.');

    const findings = await runtime.diagnostics.collect(runtime.snapshot());

    expect(findings.some((finding) => finding.code === 'PROVIDER_OLLAMA_OFFLINE')).toBe(true);
    expect(findings.some((finding) => finding.affectedModule === `task:${task.id}`)).toBe(true);
  });
});