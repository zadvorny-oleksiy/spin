import { AudioContext } from 'react-native-audio-api';

import { Deck } from './deck';
import { setUpSession } from './session';

let deck: Deck | null = null;

/** The one deck, made on first use. */
export function getDeck() {
  if (!deck) {
    setUpSession();
    deck = new Deck(new AudioContext({ latencyHint: 'playback' }));
  }
  return deck;
}
