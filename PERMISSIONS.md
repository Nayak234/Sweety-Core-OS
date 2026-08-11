# Permissions

## Current behavior

- The mobile app has a local `PermissionEngine` in `artifacts/mobile/lib/ai/PermissionEngine.ts`.
- It distinguishes safe versus confirmation-required actions, but it is still UI-local and policy-light.

## Phase 1 runtime

`lib/sweety-core` now includes a shared `PermissionEngine` and permission model supporting:

- `ALWAYS_ASK`
- `ASK_FOR_SENSITIVE_ACTIONS`
- `TRUSTED_ACTION`

The shared engine returns:

- allow or deny
- whether confirmation is required
- audit labels for logging

## Missing pieces

- persisted permission profiles
- owner-managed policy editing
- runtime audit trail
- sensitive action review UI backed by stored records