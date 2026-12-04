# Features

What the app does today. The plan is in `SPEC.md`; the order things were built in is in `HISTORY.md`.

- **A development build** — `expo-dev-client` with `react-native-audio-api`, built by `npx expo prebuild` + `xcodebuild`; no background audio, no permissions.
- **Portrait on a phone, landscape on an iPad** — `orientation: portrait`, and `UISupportedInterfaceOrientations~ipad` for the iPad (full screen).
- **The look** — the channel's navy, paper-white type in **Fraunces**, walnut and brass in `Colors`.
- **Demo settings** — `src/config.ts`: `DEMO_RECORD`, `SHOW_RATE`, only with `EXPO_PUBLIC_DEMO=1`.
- **The player in Skia** — a square walnut plinth with a grain; a metal platter whose rim carries two rows of strobe dots (108 stand still at 33⅓, 80 at 45 on a 60 Hz screen); the vinyl with ~70 grooves of varying sheen, a paper label and the spindle; a glare of two light wedges that stays put while the record turns under it. Platter and record turn as Skia groups driven by shared values.
