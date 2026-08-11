# Android

## Current state

- Expo/React Native mobile app exists in `artifacts/mobile`
- Android manifest includes broad permissions for voice, storage, location, and overlays
- mobile voice/chat/settings/memory/agents screens exist

## What works

- the project has an Android app configuration and builds have succeeded previously
- mobile logic can open browser, deep links, and local storage-backed features

## Risks

- `react-native-keyboard-controller` is still present in the mobile dependency graph and app imports, despite prior path-length issues
- Android permissions are declared, but several corresponding capabilities still rely on placeholders or partial implementations
- always-on wake word and secure speaker verification are not implemented

## Guidance

- avoid adding native modules without immediate Android build verification
- keep autolinked native dependency paths shallow
- move runtime ownership into shared core code before expanding mobile-only behavior