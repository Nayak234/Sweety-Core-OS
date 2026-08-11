# Windows

Windows support is not implemented as a host runtime yet.

Current state:

- there is no tray app
- there is no startup service
- there is no Windows automation bridge
- there is no wake-word listener for Windows

Relevant repository constraint:

- native path length problems have already been observed on Windows, especially around deep pnpm paths and `react-native-keyboard-controller`

Recommendation:

- use a short workspace path such as `C:\Sweety`
- validate native dependencies immediately after adding them
- keep the core runtime UI-independent so a Windows host can be added cleanly