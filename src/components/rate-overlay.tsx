import { StyleSheet, View } from 'react-native';
import { type SharedValue, useDerivedValue } from 'react-native-reanimated';

import { Colors, Fonts } from '@/constants/theme';
import { rateLabel } from '@/player/time';

import { LiveText } from './live-text';

/** SHOW_RATE: the playbackRate the sound is playing at, every frame. */
export function RateOverlay({ rate }: { rate: SharedValue<number> }) {
  const text = useDerivedValue(() => `playbackRate ${rateLabel(rate.value)}`);
  return (
    <View style={styles.badge} pointerEvents="none">
      <LiveText
        text={text}
        initial="playbackRate ×0.00"
        style={styles.text}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: 64,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.edge,
    backgroundColor: Colors.glass,
  },
  text: {
    fontFamily: Fonts.semiBold,
    fontSize: 22,
    color: Colors.accent,
    fontVariant: ['tabular-nums'],
    minWidth: 230,
    textAlign: 'center',
  },
});
