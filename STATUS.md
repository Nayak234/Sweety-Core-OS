# Status

## Current milestone

Phase 1 foundation is in progress.

Completed in this change:

- added `lib/sweety-core`
- implemented shared event bus
- implemented shared task engine
- implemented shared agent registry
- implemented shared permission engine
- implemented shared provider manager
- implemented shared diagnostics engine
- added focused tests for the shared runtime
- documented current repository state and migration gaps

Still incomplete:

- mobile app still owns orchestration logic locally
- agent cards are not runtime-backed
- provider health is still configuration-only in the mobile UI
- wake word and speaker verification are placeholders
- Windows runtime does not exist
- background runtime does not exist