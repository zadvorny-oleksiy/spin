import { StyleSheet } from 'react-native';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { type Layout, toPoints } from '@/player/geometry';
import { needleAt } from '@/tonearm/geometry';

const SIZE = 44;

/**
 * An invisible marker over the arm's head, for tests and screen
 * readers: touches pass through it to the turntable's gesture.
 */
export function ArmHandle({
  layout,
  armAngle,
}: {
  layout: Layout;
  armAngle: SharedValue<number>;
}) {
  const style = useAnimatedStyle(() => {
    const needle = needleAt(armAngle.value);
    const p = toPoints(layout, needle.x, needle.y);
    return {
      transform: [
        { translateX: p.x - SIZE / 2 },
        { translateY: p.y - SIZE / 2 },
      ],
    };
  });
  return (
    <Animated.View
      testID="tonearm"
      accessibilityLabel="Tonearm"
      pointerEvents="none"
      style={[styles.handle, style]}
    />
  );
}

const styles = StyleSheet.create({
  handle: { position: 'absolute', left: 0, top: 0, width: SIZE, height: SIZE },
});
