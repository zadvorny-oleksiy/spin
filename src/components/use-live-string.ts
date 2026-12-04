import { useState } from 'react';
import {
  type SharedValue,
  useAnimatedReaction,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

/**
 * A string made on the UI thread, as React state: it crosses to the
 * JS thread only when it changes (the clock once a second).
 */
export function useLiveString(text: SharedValue<string>, initial: string) {
  const [value, setValue] = useState(initial);
  useAnimatedReaction(
    () => text.value,
    (now, before) => {
      if (now !== before) scheduleOnRN(setValue, now);
    },
  );
  return value;
}
