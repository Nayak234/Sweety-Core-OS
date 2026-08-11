# Voice

## Current implementation

The mobile app contains:

- `VoiceEngine` state handling
- transcript-triggered wake-word placeholder logic
- text-to-speech integration hooks
- voice UI flows

## Not implemented

- real local wake-word engine
- speaker verification enrollment and matching
- background voice listener service
- secure speaker profile storage
- trusted voice session pipeline

`WakeWordEngine` currently detects `sweety` only from already-captured transcript text. `SpeakerVerifier` is explicitly stubbed and returns `VOICE_VERIFICATION_NOT_IMPLEMENTED`.

This means wake word and speaker verification must be treated as not implemented.