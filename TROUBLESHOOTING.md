# Troubleshooting

## Known Windows/native issues

- Long pnpm and native build paths can break Android CMake/Ninja builds.
- `react-native-keyboard-controller` has been associated with long generated native paths.
- missing Android SDK configuration can block Expo and Gradle workflows.

## Current diagnostics limitation

The mobile diagnostics surface is still static and does not yet inspect the real runtime or environment deeply.

## Immediate checks

1. Run `pnpm run typecheck`.
2. Run `pnpm --filter @workspace/mobile run test`.
3. Run the core runtime tests.
4. Verify Android SDK and local properties before native builds.