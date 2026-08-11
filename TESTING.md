# Testing

Current verified commands:

- `pnpm --filter @workspace/mobile run test`
- `pnpm --filter @workspace/mobile exec tsc -p tsconfig.json --noEmit`
- `pnpm exec tsc -p lib/sweety-core/tsconfig.json --noEmit`
- `pnpm --filter @workspace/mobile exec vitest run --config ../../lib/sweety-core/vitest.config.ts --root ../../lib/sweety-core`

Current automated coverage:

- mobile command pipeline tests
- provider validation tests
- core runtime Phase 1 tests for event bus, tasks, agents, permissions, providers, and diagnostics

Missing coverage:

- real provider integration tests
- Android build verification in CI
- Windows host tests
- voice wake-word tests
- speaker verification tests
- shared agent health tests