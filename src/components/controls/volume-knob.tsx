import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Colors, Fonts } from '@/constants/theme';
import { levelAfter, pointerAngle, stepLevel } from '@/player/knob';

type Props = {
  level: number;
  /** While turning, every change. */
  onChange: (level: number) => void;
  /** Let go: the level to keep. */
  onSettle: (level: number) => void;
};

const SIZE = 64;

/** A brass volume knob: drag up to turn it up. */
export function VolumeKnob({ level, onChange, onSettle }: Props) {
  const value = useSharedValue(level);
  const start = useSharedValue(level);

  useEffect(() => {
    value.set(level);
  }, [level, value]);

  const turn = usePanGesture({
    minDistance: 0,
    onBegin: () => {
      start.set(value.value);
    },
    onUpdate: (event) => {
      const next = levelAfter(start.value, event.translationY);
      if (next === value.value) return;
      value.set(next);
      scheduleOnRN(onChange, next);
    },
    onFinalize: () => {
      scheduleOnRN(onSettle, value.value);
    },
  });

  const pointer = useAnimatedStyle(() => ({
    transform: [{ rotate: `${pointerAngle(value.value)}rad` }],
  }));

  const step = (up: boolean) => {
    const next = stepLevel(level, up);
    onChange(next);
    onSettle(next);
  };

  return (
    <View style={styles.column}>
      <GestureDetector gesture={turn}>
        <View
          testID="volume"
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Volume"
          accessibilityValue={{
            min: 0,
            max: 100,
            now: Math.round(level * 100),
          }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) =>
            step(e.nativeEvent.actionName === 'increment')
          }
          style={styles.knob}
        >
          <Animated.View style={[styles.face, pointer]}>
            <View style={styles.pointer} />
          </Animated.View>
        </View>
      </GestureDetector>
      <Text style={styles.label}>Volume</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  column: { alignItems: 'center', gap: 6 },
  knob: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    padding: 4,
    backgroundColor: '#2A2116',
    borderWidth: 1,
    borderColor: Colors.edge,
  },
  face: {
    flex: 1,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    backgroundColor: Colors.accent,
    borderWidth: 2,
    borderColor: '#C9954F',
  },
  pointer: {
    marginTop: 5,
    width: 4,
    height: 14,
    borderRadius: 2,
    backgroundColor: Colors.night,
  },
  label: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    letterSpacing: 2,
    color: Colors.faint,
    textTransform: 'uppercase',
  },
});
