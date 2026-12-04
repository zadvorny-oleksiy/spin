# Features

What the app does today. The plan is in `SPEC.md`; the order things were built in is in `HISTORY.md`.

- **A development build** — `expo-dev-client` with `react-native-audio-api`, built by `npx expo prebuild` + `xcodebuild`; no background audio, no permissions.
- **Portrait on a phone, landscape on an iPad** — `orientation: portrait`, and `UISupportedInterfaceOrientations~ipad` for the iPad (full screen).
- **The look** — the channel's navy, paper-white type in **Fraunces**, walnut and brass in `Colors`.
- **Demo settings** — `src/config.ts`: `DEMO_RECORD`, `SHOW_RATE`, only with `EXPO_PUBLIC_DEMO=1`.
- **The player in Skia** — a square walnut plinth with a grain; a metal platter whose rim carries two rows of strobe dots (108 stand still at 33⅓, 80 at 45 on a 60 Hz screen); the vinyl with ~70 grooves of varying sheen, a paper label and the spindle; a glare of two light wedges that stays put while the record turns under it. Platter and record turn as Skia groups driven by shared values.
- **The sound of the record** — the track decoded into an `AudioBuffer` and played by an `AudioBufferSourceNode` whose `playbackRate` is the record's speed, sent from the UI thread every frame it changes; slower is lower, 0 is silence. The level follows the speed below 0.3× (a cartridge's voltage is proportional to the needle's speed), so a stopping record fades out instead of clicking.
- **Start / Stop** — the motor brings the platter from rest to 33⅓ in 0.8 s and back at an even rate: the pitch rises and sags in a straight line. The time beside the button runs with the needle.
- **`SHOW_RATE`** — the `playbackRate` live at the bottom of the screen.
- **The tonearm** — grab its head and drag: it lifts (the music stops), swings about its pivot and, let go over the music, comes down on a soft spring; the sound starts the moment the needle touches. Where it lands is where the music plays from — the groove spirals in evenly, so the arm's radius is the time; while it plays, the arm creeps inwards. Let go off the record and it swings back to its rest. At the run-out it lifts, goes home and the motor stops. The arm has a shadow that moves away as it rises.
- **Scratch** — put a finger on the record and it stops under it; turn it and the record turns exactly as far, the music playing at the finger's speed — forwards, slowly, backwards. Let go and it catches up with the platter in a quarter of a second. Works with the motor off too (a record you push by hand).
- **The shelf** — three sleeves above the player, covers drawn in code: Night Rain (indigo, a low moon behind slanted rain), Slow Steps (terracotta, a staircase), Warm Window (amber to rose, four lit panes). Each record peeks out of its sleeve; the one on the platter is missing from its own. Tap a sleeve: the arm lifts and goes home, the record on the platter slides off to the shelf, the new one rises out of its sleeve and slides on. The record's label carries its cover's colours and title.
- **33 / 45** — two speed buttons under the player; 45 runs the platter and the music 1.35 times faster (the platter ramps there), and the outer row of strobe dots stands still instead of the inner one.
- **Volume** — a brass knob: drag up to turn it up, its pointer sweeps 270°; screen readers can step it by a tenth. Heard as even steps (the level is squared).
- **Groove noise** — a faint hiss of the needle in the groove (no crackle), off until asked for; it follows the record — lower when slow, gone when it stops or the needle lifts.
- **Remembered** — the last record and the volume, in AsyncStorage; a demo (`DEMO_RECORD`) starts on its record at the default volume and saves nothing.
- **iPad in landscape** — the player as tall as the screen, the shelf and the controls in a column beside it; a record slides off towards the shelf on the right. The same components, one layout function.
- **The icon** — an Icon Composer file: a black record with faint grooves and an amber label, a silver tonearm with a brass headshell, on a gradient from walnut to navy.
- **A release build for iPhone** — Release configuration, the Personal Team, no demo code switched on.
