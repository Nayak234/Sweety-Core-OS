# Architecture

## Current layers

### Interface layer

- `artifacts/mobile`: Expo mobile UI, local storage, voice interaction screens, settings, agent cards.
- `artifacts/api-server`: minimal API server exposing `/api/healthz` and download-related routes.

### Core runtime layer

- `lib/sweety-core`: Phase 1 runtime foundation.
- Contains reusable primitives for:
  - `EventBus`
  - `TaskEngine`
  - `AgentRegistry`
  - `PermissionEngine`
  - `ProviderManager`
  - `DiagnosticsEngine`
  - `SweetyRuntime`

### Integration layer

- Mobile-local agents remain under `artifacts/mobile/lib/ai`.
- These agents are not yet wired into `lib/sweety-core`.
- Provider access is still UI-local and based on direct API requests in the mobile app.

## Current architecture gap

The largest architectural problem before this change was that orchestration lived inside the Expo app. The new `lib/sweety-core` package establishes the boundary needed to move shared runtime behavior out of UI code, but the migration is incomplete.

## Target migration path

1. Move agent contracts and runtime status ownership from `artifacts/mobile/lib/ai` into `lib/sweety-core`.
2. Replace UI-generated agent status with runtime-driven health and task state.
3. Move provider health and tool orchestration behind `ProviderManager` and shared agent execution contracts.
4. Add durable audit logging, task persistence, and permission records.
5. Introduce Windows and Android host adapters that consume the same core runtime.