# Spec

Agreed on 2026-10-29 before any code was written (plan: `~/Desktop/Youtube/plans/vinyl/PLAN.md`). `FEATURES.md` and `HISTORY.md` describe what is actually built; this file is the plan.

A record player. Pick a record from a shelf of sleeves, it slides out and lands on the platter; press Start and the platter spins up; drag the tonearm onto the record and it drops with a spring and plays. Where the arm sits is where you are in the track. Put a finger on the record and it stops under it — move the finger and the music scratches forwards and backwards; let go and the record catches up with the platter. Stop the motor and the sound sags down to nothing, as a real turntable's does. The point of the video: playback speed driving the pitch of a decoded track (`playbackRate`), one number — the record's speed — shared by the picture and the sound, the geometry of a tonearm, an angular velocity from a finger, and a turntable drawn entirely with Skia.

## Platform
- 📱 A phone in **portrait** and 🖥 an iPad in **landscape**, one adaptive layout. UI in English. The name on the icon: **Spin**.
- Expo SDK 58 + **`expo-dev-client`**: `react-native-audio-api` is a native module, so the app is a development build made with `npx expo prebuild` and `xcodebuild` — not Expo Go.
- Dependencies: `react-native-audio-api` (1.0: `decodeAudioData`, `AudioBufferSourceNode` with `playbackRate`, `GainNode`), `@shopify/react-native-skia`, Reanimated, Gesture Handler, AsyncStorage, `expo-asset`, `@expo-google-fonts/fraunces`; jest (`jest-expo`) for the logic.
- No network, no permissions. The last record and the volume are kept in AsyncStorage.

## Music
- **Three records** — the channel's own tracks from `audio/music-gen` (Stable Audio Open, rainy lo-fi **without crackle**), cut and approved on 2026-10-29 (`plans/vinyl/tracks/`): **Night Rain** (3:08), **Slow Steps** (3:03), **Warm Window** (3:03). No licensing questions.
- The covers are generated in code (Skia: gradients, shapes and the title) — no images.
- **No needle crackle.** Instead a barely audible "groove noise", **off by default**.

## `src/config.ts` (demo only: `EXPO_PUBLIC_DEMO=1`)
- `DEMO_RECORD` (`EXPO_PUBLIC_DEMO_RECORD`): which record is on the platter at launch (`night-rain` | `slow-steps` | `warm-window`).
- `SHOW_RATE` (`EXPO_PUBLIC_SHOW_RATE=1`): the current `playbackRate` shown on top — for the explanations.

## Mechanics
- **Choosing a record** — a horizontal shelf of sleeves; a tap slides the record out and lays it on the platter.
- **Tonearm** — drag it onto the record; it lowers with a spring and the sound starts. The arm's position is the position in the track (drag it and you seek).
- **Spin-up / stop**: a Start/Stop button; `playbackRate` goes smoothly 0 → 1 in ~0.8 s (and back) — the characteristic sag of the pitch.
- **33 / 45 RPM** — a switch; rotation and sound ×1.35.
- **Scratch**: a finger on the record "brakes" it; the finger's angular velocity → `playbackRate`. Backwards — the plan: a separate **reversed buffer**, switching between the forward and the reversed `AudioBufferSourceNode` at the same position with a short (~10 ms) crossfade. Let go and the record speeds back up to the platter.
- The record turns with Reanimated; its angle is the integral of its speed — the very speed the sound plays at.

## Look
- The channel's navy; the player is dark "wood" in a gradient; the platter's edge has strobe dots (at exactly 33⅓ they seem to stand still — a nice detail).
- Grooves — concentric Skia circles, with a glare that doesn't turn (the light is outside).
- Font **Fraunces** (a retro serif) — not Horizon's Outfit, Luna's Space Grotesk, Orbits' Sora, Pitch's Chakra Petch or Glide's Syne.
- `userInterfaceStyle: dark`.

## Chapters (build order)
1. **Start** — the dev build, the theme, Fraunces, `config.ts`.
2. **The player in Skia** — the platter, the grooves, the glare, the strobe.
3. **Audio** — the buffer, `playbackRate`, spin-up and stop.
4. **Tonearm** — the gesture, the spring, position = time.
5. **Scratch** — the angular velocity, playing backwards, the crossfade.
6. **The shelf** — sleeves, covers drawn in code.
7. **33/45, AsyncStorage, the iPad layout.**
8. **Release build**, the finale.

## Open
- Check the reverse switch for clicks; the fallback is a `WorkletSourceNode` that reads the buffer itself.

## testIDs (planned)
- `record` — the record on the platter (scratch); `tonearm` — the arm's head
- `start-stop`, `speed-33`, `speed-45`, `volume`, `groove-noise`
- `sleeve-<id>` — the sleeves on the shelf (`sleeve-night-rain`, …)
