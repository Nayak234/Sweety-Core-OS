# SWEETY AI OPERATING SYSTEM

Sweety is a personal AI operating system, not a single chatbot screen. This repository currently contains:

- a mobile Expo interface in `artifacts/mobile`
- a small Express API server in `artifacts/api-server`
- generated API client/spec packages in `lib/api-client-react`, `lib/api-spec`, and `lib/api-zod`
- a new UI-independent core runtime foundation in `lib/sweety-core`

Current status:

- The mobile app includes a local command pipeline, basic agent adapters, storage-backed memory, provider configuration validation, and a voice interaction UI.
- Phase 1 core runtime primitives now exist in `lib/sweety-core`: event bus, task engine, agent registry, permission engine, provider manager, diagnostics engine, and a runtime facade.
- Wake word detection, speaker verification, real provider health checks, real background runtime, and Windows automation are not implemented yet.

Start with [STATUS.md](STATUS.md), [ARCHITECTURE.md](ARCHITECTURE.md), and [docs/CURRENT_STATE_AUDIT.md](docs/CURRENT_STATE_AUDIT.md).

Useful commands:

- `pnpm run typecheck`
- `pnpm --filter @workspace/mobile run test`
- `pnpm exec tsc -p lib/sweety-core/tsconfig.json --noEmit`
- `pnpm --filter @workspace/mobile exec vitest run --config ../../lib/sweety-core/vitest.config.ts --root ../../lib/sweety-core`