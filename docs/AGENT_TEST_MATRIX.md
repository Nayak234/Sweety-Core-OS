# Agent Test Matrix

## Current state

The repository does not yet contain a full agent test lab. Current coverage is limited to unit-style tests around the mobile command pipeline and the new core runtime package.

## Required agent test categories

- Health Test
- Capability Test
- Permission Test
- Mock Execution
- Safe Real Execution
- Error Test
- Timeout Test
- Cancellation Test

## Initial matrix

| Agent | Health | Capability | Permission | Mock | Safe Real | Error | Timeout | Cancel | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Assistant | Not Implemented | Not Implemented | Not Implemented | Not Implemented | Not Implemented | Not Implemented | Not Implemented | Not Implemented | Missing shared agent runtime binding |
| Planner | Not Implemented | Not Implemented | Not Implemented | Not Implemented | Not Implemented | Not Implemented | Not Implemented | Not Implemented | Missing agent implementation |
| Memory | Partial | Partial | Not Implemented | Partial | Partial | Partial | Not Implemented | Not Implemented | Mobile-only implementation exists |
| Browser | Partial | Partial | Partial | Partial | Partial | Partial | Not Implemented | Not Implemented | Mobile-only implementation exists |
| File | Partial | Partial | Partial | Partial | Partial | Partial | Not Implemented | Not Implemented | Mobile-only implementation exists |
| Calendar | Partial | Partial | Partial | Partial | Partial | Partial | Not Implemented | Not Implemented | Mobile-only implementation exists |
| Contacts | Partial | Partial | Partial | Partial | Partial | Partial | Not Implemented | Not Implemented | Mobile-only implementation exists |
| Phone | Partial | Partial | Partial | Partial | Partial | Partial | Not Implemented | Not Implemented | Platform-limited |
| SMS | Partial | Partial | Partial | Partial | Partial | Partial | Not Implemented | Not Implemented | Platform-limited |
| WhatsApp | Partial | Partial | Partial | Partial | Partial | Partial | Not Implemented | Not Implemented | Requires installed app/deep link |
| Email | Partial | Partial | Partial | Partial | Not Implemented | Partial | Not Implemented | Not Implemented | Requires provider integration |
| Research | Partial | Partial | Partial | Partial | Partial | Partial | Not Implemented | Not Implemented | Search-provider abstraction exists |

## Next step

Create a shared `tests/agents` harness that runs against `lib/sweety-core` contracts instead of mobile UI state.