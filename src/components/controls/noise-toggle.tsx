import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

type Props = { on: boolean; onPress: () => void };

/** The faint hiss of the groove: off unless asked for. */
export function NoiseToggle({ on, onPress }: Props) {
  return (
    <Pressable
      testID="groove-noise"
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={[styles.pill, on && styles.on]}
    >
      <Text style={[styles.label, on && styles.labelOn]}>Groove noise</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.edge,
  },
  on: { borderColor: Colors.accent },
  label: { fontFamily: Fonts.italic, fontSize: 14, color: Colors.dim },
  labelOn: { color: Colors.accent },
});
