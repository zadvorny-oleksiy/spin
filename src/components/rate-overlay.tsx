import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type SharedValue, useDerivedValue } from 'react-native-reanimated';

import { Colors, Fonts } from '@/constants/theme';
import { rateLabel } from '@/player/time';

import { useLiveString } from './use-live-string';

/** SHOW_RATE: the playbackRate the sound is playing at. */
export function RateOverlay({ rate }: { rate: SharedValue<number> }) {
  const label = useDerivedValue(() => `playbackRate ${rateLabel(rate.value)}`);
  const text = useLiveString(label, 'playbackRate ×0.00');
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[styles.badge, { bottom: bottom / 3 }]} pointerEvents="none">
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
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
