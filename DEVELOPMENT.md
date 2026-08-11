# Development

Recommended loop:

1. Audit the target module.
2. Make the smallest runtime-first change.
3. Run narrow tests/typechecks.
4. Update docs and status.
5. Commit only the validated slice.

Current repository guidance:

- prefer pnpm workspace commands
- keep native dependency changes small and verified immediately
- avoid reintroducing long-path native modules without proof they are safe on Windows
- move orchestration into shared runtime code instead of adding more UI-local logic