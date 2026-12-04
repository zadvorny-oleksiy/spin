# Features

What the app does today. The plan is in `SPEC.md`; the order things were built in is in `HISTORY.md`.

- **A development build** — `expo-dev-client` with `react-native-audio-api`, built by `npx expo prebuild` + `xcodebuild`; no background audio, no permissions.
- **Portrait on a phone, landscape on an iPad** — `orientation: portrait`, and `UISupportedInterfaceOrientations~ipad` for the iPad (full screen).
- **The look** — the channel's navy, paper-white type in **Fraunces**, walnut and brass in `Colors`.
- **Demo settings** — `src/config.ts`: `DEMO_RECORD`, `SHOW_RATE`, only with `EXPO_PUBLIC_DEMO=1`.
