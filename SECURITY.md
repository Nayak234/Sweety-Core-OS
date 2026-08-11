# Security

Current security posture:

- API keys are stored through the mobile app settings flow and should remain outside normal memory records.
- The workspace uses pnpm `minimumReleaseAge` protections in `pnpm-workspace.yaml`.
- The mobile command pipeline has confirmation gates for many sensitive actions.

Current gaps:

- No dedicated secure audit log exists yet.
- No encrypted voice embedding store exists because speaker verification is not implemented.
- No trusted device/session model exists beyond local UI context flags.
- No GitHub write-permission workflow exists.

Required next steps:

1. Add an append-only security audit log at the core runtime layer.
2. Separate secrets from normal memory persistence.
3. Add explicit permission records for every external side effect.
4. Add secure storage and rotation rules for provider credentials.