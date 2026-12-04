# Technical decisions

## A development build, not Expo Go
The sound is a decoded track played at a speed that changes every frame, forwards and backwards — `AudioBufferSourceNode.playbackRate`. Only `react-native-audio-api` gives React Native that, and it is native code that Expo Go doesn't include, so the app is a development build: `expo-dev-client` + `npx expo prebuild` + `xcodebuild`, the same path for the simulator and the iPhone. Everything native is configured in `app.json` — `ios/` stays generated and ignored.

## Portrait on a phone, landscape on an iPad
A turntable is a square with a strip of controls; a phone in portrait puts the strip under it, an iPad in landscape beside it. `orientation: portrait` is the phone's; the iPad gets its own list in `UISupportedInterfaceOrientations~ipad` through `ios.infoPlist`, and `requireFullScreen` — otherwise iPadOS insists on all four orientations for Split View.

## No background audio, no permissions
The library's config plugin adds the `audio` background mode and Android's foreground-service permissions by default. A record player you look at doesn't need to play from the lock screen, so the plugin gets `iosBackgroundMode: false` and no Android permissions.

## The tracks ship as MP3 assets
The three records are the channel's own music (Stable Audio Open), ~2.6 MB each as MP3. `decodeAudioData` takes the `require()` of the file itself — Metro's URL in development, the bundled file in a release — and turns it into samples; only the record on the platter is decoded (a 3-minute stereo track is ~70 MB as floats).

## Demo settings in `config.ts`
The plan names `src/config.ts` with `DEMO_RECORD` and `SHOW_RATE`, so the file keeps those names. Each value comes from an `EXPO_PUBLIC_*` variable and does nothing without `EXPO_PUBLIC_DEMO=1`, so a normal launch is always just the player.

## Record units
Everything about the turntable — the platter, the bands of the groove, the tonearm's pivot and length — is measured with the record's radius as 1 and the spindle at the origin. The maths (strobe, tonearm, scratch) then never meets a screen size; `deckLayout` scales it into points once.

## Strobe dots for a 60 Hz screen
A real strobe ring is lit by a lamp flickering with the mains; on a phone the screen itself flashes a new picture 60 times a second, so the dots are counted for 60 Hz: `60 · 60 / rpm`. Two rows, as on a real platter: 108 for 33⅓ and 80 for 45. On a 120 Hz iPad the 33⅓ row moves half a spacing a frame and looks still but doubled.

## Pictures recorded once, turned as a whole
The grooves are circles, so turning them changes nothing on screen; only the label shows the turn. Each layer is drawn once into an `SkPicture` and the canvas only rotates a group per frame — nothing is redrawn while the record spins. The glare is a separate picture on top that never turns: the light belongs to the room.

## No ⅓ in Fraunces
Fraunces has no glyph for ⅓, so the label says "33 RPM".

## The physics runs on the UI thread, the sound follows
The record's speed is integrated once a frame in a Reanimated frame callback: the same number turns the record on screen, moves the position and is the sound's `playbackRate`. The audio graph lives on the JS thread, so the speed goes there with `scheduleOnRN` — only when it changes, so a record at a steady speed sends nothing. The sound is a few milliseconds behind the picture, which nobody can hear; the picture never waits for the JS thread.

## The motor ramps linearly
A direct-drive motor pushes with a steady torque, so the platter's speed changes at a steady rate — and the pitch slides in a straight line. `SPIN_UP` is the same 0.8 s at either speed, so the acceleration scales with the target.

## The level follows the speed
At a standstill a buffer source with a tiny rate keeps outputting its last sample — a DC offset that clicks when it finally stops. A real cartridge's voltage is proportional to the needle's velocity, so the level is `|rate| / 0.3` below 0.3× and full above: the record fades to silence as it stops, and slow scratches are quieter, as on a real deck.

## The tonearm in a straight line of time
A record's groove has a constant pitch, so its radius falls evenly with time: position ↔ radius is a straight line from the lead-in (0.96) to the run-out (0.41). The arm's angle for a radius comes from the law of cosines, so the arm can be dragged anywhere and the music found from where the needle is — no lookup tables.

## The needle drops when the arm touches, not when the finger lifts
Letting go starts a spring on the arm's height; the frame callback watches the height and drops the needle when it is within 2 % of the record. The sound starts with the picture of the needle touching, and a quick release (before the arm was fully raised) lands sooner, as it would.

## The last finger up
Gesture Handler 3's manual gesture reports `numberOfTouches` after the change on iOS (0 when the last finger lifts); the test is `numberOfTouches <= changedTouches.length`, which is right whether the lifted finger is counted or not.

## Backwards with a negative playbackRate, not a reversed buffer
The plan kept a reversed copy of the track in reserve: switch to it at the mirrored position when the finger changes direction, with a 10 ms crossfade — and a `WorkletSourceNode` as the fallback if that clicked. `react-native-audio-api` 1.0 plays an `AudioBufferSourceNode` backwards on its own when `playbackRate` is negative (its processor reads the buffer in either direction and interpolates), so one source does both directions: there is no seam to hide, no second 70 MB buffer, and the position never jumps. A change of direction passes through a speed of zero, where the level (`loudnessAt`) is zero too — recorded from the simulator, the waveform glides through it without a step.

## The record follows the finger exactly; the sound follows it smoothly
Held, the record turns by exactly the finger's angle — the position must not drift from under the finger. Only the speed sent to the sound is smoothed (30 ms), because a finger reports its position unevenly and the raw speed would buzz. The smoothed speed integrates to the same distance, so the sound ends up where the record is.

## The platter keeps turning under a held record
A real record sits on a felt slipmat: holding it doesn't stop the motor. So the platter and the record are two speeds and two angles; let go and the record catches up with the platter at a steady 4 × speed per second.

## Covers drawn from numbers
The plan says no images: each cover is a gradient, a motif and a title, all from a few colours and a seed. The motifs are plain lists of shapes in a unit square (`records/motifs.ts`) so they can be tested and drawn at any size — the shelf's sleeves and, in the cover's colours, the record's label.

## A record on the platter is missing from its sleeve
The shelf shows where each record is: a sliver of vinyl above every sleeve except the one whose record is on the platter. Choosing another record is a little journey — the arm goes home, the old record slides off towards the shelf, the new one rises out of its sleeve and slides on — so the sleeve chosen and the record on the platter are two separate states, 0.38 s apart.

## Text from the UI thread as React state
The clock and the rate are computed on the UI thread. Writing them straight into a `TextInput` through animated props was cheap, but any re-render of the screen reset the input to its first text. They now cross to React with `useAnimatedReaction` only when the string changes — the clock once a second.

## The groove noise is generated and rides the record
A recorded crackle is what the user didn't want; a needle in a clean groove still hisses faintly. The hiss is two seconds of seeded, softened white noise made at launch — different in each ear — looped with its ends blended. It goes into the same speed-following gain as the music, and its `playbackRate` is the record's speed, so it lowers as the record slows and vanishes when it stops or the needle lifts. It is off by default and not remembered: the plan keeps only the record and the volume.

## The volume is a drag, not a twist
A real knob is turned with two fingers; on a touch screen a vertical drag is easier and more precise. 180 pt covers the whole range; the pointer sweeps 270° like a real knob's. The level is squared on the way to the gain, so equal turns sound like equal steps.

## One layout function
`screenLayout(width, height, insets)` decides everything that depends on the screen — portrait or landscape, the plinth's side, the sleeves', the column's, where a record slides to — so the screen component only arranges three blocks (shelf, player, panel) in a column or in a row, and the layouts are tested for real device sizes.

## The release is built the same way as the dev client
`npx expo run:ios --device` never passes `-allowProvisioningUpdates`, so a free Personal Team gets no profile. The release is `expo prebuild` + the team written into the generated project (it is ignored by git, `app.json` stays clean) + `xcodebuild -configuration Release -allowProvisioningUpdates`, then `devicectl` installs it.
