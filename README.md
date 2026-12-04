# Spin

A record player: three records on a shelf, a tonearm that drops with a
spring, spin-up and stop that bend the pitch, 33/45 RPM and scratching
with a finger. Expo SDK 58 development build with
`react-native-audio-api` and Skia.

```bash
npm install
npx expo prebuild -p ios
xcodebuild -workspace ios/Spin.xcworkspace -scheme Spin \
  -configuration Debug -sdk iphonesimulator -derivedDataPath ios/build/dd
npx expo start            # the dev client loads JS from Metro
npm test                  # jest
```

Demo flags (only with `EXPO_PUBLIC_DEMO=1`): `EXPO_PUBLIC_DEMO_RECORD`
(`night-rain` | `slow-steps` | `warm-window`), `EXPO_PUBLIC_SHOW_RATE=1`.
