import { AudioManager } from 'react-native-audio-api';

/**
 * A record player is a music player: the `playback` category plays
 * with the silent switch on and pauses other apps' music.
 */
export function setUpSession() {
  AudioManager.setSystemOptions({
    ios: { category: 'playback', mode: 'default' },
  });
}
