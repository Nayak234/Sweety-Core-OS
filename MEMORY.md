# Memory

## Current implementation

Persistent memory in the mobile app is backed by AsyncStorage in `artifacts/mobile/lib/memory/memoryStore.ts`.

Implemented today:

- add memory
- update memory
- delete memory
- search memory
- clear memory

Limitations:

- only one local storage tier exists
- no explicit short-term versus long-term versus episodic separation
- no permission controls per memory record
- no inspection trail
- no secure secret partition

## Required evolution

The target model should split memory into:

- short-term conversation memory
- session/workflow memory
- long-term memory
- episodic task memory
- procedural preference memory

That work has not started yet at the shared runtime layer.