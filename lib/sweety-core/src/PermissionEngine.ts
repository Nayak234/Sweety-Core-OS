import type { PermissionDecision, PermissionProfile, PermissionRequest } from './types';

export class PermissionEngine {
  evaluate(request: PermissionRequest, profile: PermissionProfile): PermissionDecision {
    if (profile.blockedTools?.includes(request.tool)) {
      return {
        allowed: false,
        requiresConfirmation: false,
        reason: `${request.tool} is blocked by the current permission profile.`,
        auditLabel: 'PERMISSION_DENIED',
      };
    }

    if (profile.allowedTools?.includes(request.tool)) {
      return {
        allowed: true,
        requiresConfirmation: false,
        reason: `${request.tool} is explicitly allowed.`,
        auditLabel: 'PERMISSION_GRANTED',
      };
    }

    if (profile.mode === 'TRUSTED_ACTION' && request.sessionTrusted && request.risk !== 'dangerous') {
      return {
        allowed: true,
        requiresConfirmation: false,
        reason: 'Trusted session allows this action.',
        auditLabel: 'PERMISSION_GRANTED',
      };
    }

    if (profile.mode === 'ASK_FOR_SENSITIVE_ACTIONS' && request.risk === 'safe') {
      return {
        allowed: true,
        requiresConfirmation: false,
        reason: 'Safe action allowed by policy.',
        auditLabel: 'PERMISSION_GRANTED',
      };
    }

    return {
      allowed: false,
      requiresConfirmation: true,
      reason: `Confirmation required for ${request.risk} action ${request.action}.`,
      auditLabel: 'PERMISSION_REQUIRED',
    };
  }
}