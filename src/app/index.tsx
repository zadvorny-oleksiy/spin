import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import {
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';

import { Turntable } from '@/components/deck/turntable';
import { Colors, Fonts } from '@/constants/theme';
import { radiansPerSecond, RPM_33 } from '@/player/strobe';

/** 33⅓ revolutions a minute, in radians a second. */
const SPEED = radiansPerSecond(RPM_33);

export default function Player() {
  const { width } = useWindowDimensions();
  const size = width - 24;
  const platterAngle = useSharedValue(0);
  const recordAngle = useSharedValue(0);

  // For now the platter just turns at 33⅓, every frame a little more.
  useFrameCallback((frame) => {
    const dt = (frame.timeSincePreviousFrame ?? 16) / 1000;
    const turn = SPEED * dt;
    platterAngle.value += turn;
    recordAngle.value += turn;
  });

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Spin</Text>
      <Turntable
        size={size}
        platterAngle={platterAngle}
        recordAngle={recordAngle}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    backgroundColor: Colors.night,
  },
  title: { fontFamily: Fonts.black, fontSize: 40, color: Colors.text },
});
