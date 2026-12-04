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
