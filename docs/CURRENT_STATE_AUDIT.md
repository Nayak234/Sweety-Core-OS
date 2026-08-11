# Current State Audit

## What already works

- Monorepo packaging with pnpm workspaces is in place.
- Mobile Expo app exists with chat, voice, memory, agents, settings, and setup screens.
- Mobile command execution exists for a limited set of local agents in `artifacts/mobile/lib/ai`.
- Mobile memory persistence works via AsyncStorage.
- Basic provider configuration validation exists for OpenAI, Gemini/Claude-style API keys, and Ollama base URL checks.
- API server health endpoint exists at `/api/healthz`.
- Mobile automated tests pass for the existing command pipeline and provider validation.

## What partially works

- Voice interaction flow exists, but real wake-word and secure speaker verification do not.
- Permission handling exists, but only as local mobile logic without durable audit or policy storage.
- Agent routing exists, but only within the mobile app.
- Diagnostics exist, but the implementation is static and not environment-driven.
- Agent status exists in UI, but is derived from local heuristics rather than a shared runtime.

## What is mocked or fake

- `WakeWordEngine` is transcript-triggered placeholder logic, not a real wake-word detector.
- `SpeakerVerifier` is a stub returning `VOICE_VERIFICATION_NOT_IMPLEMENTED`.
- `collectRuntimeDiagnostics()` returns hard-coded diagnostic entries.
- `createAgentOverview()` constructs agent runtime state from a local static catalog and capability matrix instead of real health/task checks.
- Mobile provider state is configuration validation, not a live health check against providers.

## What is broken or incomplete

- There was no UI-independent core runtime before this change.
- No shared event bus, task engine, or shared registry was wired across interfaces.
- No Windows host runtime exists.
- No real background service exists.
- No secure speaker profile system exists.
- No real audit log exists for security-sensitive actions.
- No agent test lab exists yet beyond unit tests.

## What should be reused

- Existing mobile agents as initial adapters or prototypes.
- Existing mobile tests as a behavior safety net during migration.
- Existing provider-specific streaming request code as a reference when building shared provider adapters.
- Existing platform capability notes as documentation input, not as runtime truth.

## What should be replaced

- UI-owned orchestration in the mobile app should move into `lib/sweety-core`.
- Synthetic agent status generation should be replaced by runtime-backed health and task state.
- static runtime diagnostics should be replaced by executable environment checks.
- stubbed voice verification and wake-word layers should be replaced by host-specific implementations.

## Architectural risks

- The mobile UI currently owns too much orchestration logic.
- Agent and provider state are not shared across platforms.
- Several feature cards and statuses can be interpreted as more complete than they are.
- There is no persistent task or audit trail across sessions.

## Dependency risks

- `react-native-keyboard-controller` is still present and imported despite prior Windows path-length pain.
- Native Expo/React Native dependencies remain a recurring Android/Windows risk area.
- Provider integrations depend on external credentials but current health reporting does not validate real connectivity.

## Platform limitations

- Browser and desktop runtimes cannot claim unrestricted phone, SMS, or contacts control.
- Android cannot claim unrestricted perpetual background microphone access.
- Wake word must be local/on-device; current implementation does not meet that requirement.

## Current architecture after this change

- `lib/sweety-core` now provides reusable Phase 1 runtime primitives.
- Mobile still uses its own local command pipeline and has not been migrated yet.
- The repository is in a transitional state: better structured, but not yet a full personal AI operating runtime.

## Migration plan

1. Adopt `lib/sweety-core` as the source of truth for tasks, agents, permissions, providers, and diagnostics.
2. Wrap existing mobile agents in shared runtime contracts.
3. Replace synthetic AGENTS screen state with shared runtime status.
4. Move provider invocation and health checks behind shared adapters.
5. Add persisted audit logging and permission records.
6. Implement real host adapters for Android and Windows.
7. Add voice and speaker verification only when real local implementations exist.