import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

type Props = { on: boolean; onPress: () => void };

/** The big brass button: the motor on or off. */
export function StartStop({ on, onPress }: Props) {
  return (
    <Pressable
      testID="start-stop"
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        on && styles.on,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, on && styles.labelOn]}>
        {on ? 'Stop' : 'Start'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.accent,
    backgroundColor: Colors.glass,
  },
  on: { backgroundColor: Colors.accent },
  pressed: { transform: [{ scale: 0.96 }] },
  label: { fontFamily: Fonts.semiBold, fontSize: 19, color: Colors.accent },
  labelOn: { color: Colors.night },
});
