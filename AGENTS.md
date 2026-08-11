# Agents

## Implemented today

The mobile app currently includes these concrete local agent implementations:

- Browser
- Calendar
- Contacts
- Email
- File
- Memory
- Phone
- Research
- SMS
- WhatsApp

These live in `artifacts/mobile/lib/ai` and are executed by the mobile `CommandPipeline`.

## Important limitation

Agent cards in the UI are not yet backed by a shared runtime registry. `createAgentOverview()` builds status locally from a static catalog plus platform capability heuristics, so the AGENTS screen still contains synthetic status behavior.

## Phase 1 foundation

`lib/sweety-core` now provides a reusable `AgentRegistry` and runtime status model with these states:

- `RUNNING`
- `AVAILABLE`
- `BUSY`
- `PAUSED`
- `REQUIRES_PERMISSION`
- `REQUIRES_CONFIGURATION`
- `ERROR`
- `OFFLINE`
- `DISABLED`

## Next migration step

Move the existing mobile agents onto the shared registry contract and stop computing status inside the UI layer.