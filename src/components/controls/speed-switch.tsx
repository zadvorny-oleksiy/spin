import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

export type Rpm = 33 | 45;

type Props = { rpm: Rpm; onChange: (rpm: Rpm) => void };

/** Two speed buttons, the chosen one lit in brass. */
export function SpeedSwitch({ rpm, onChange }: Props) {
  return (
    <View style={styles.pair}>
      {([33, 45] as const).map((value) => {
        const lit = value === rpm;
        return (
          <Pressable
            key={value}
            testID={`speed-${value}`}
            accessibilityRole="button"
            accessibilityLabel={`${value} RPM`}
            accessibilityState={{ selected: lit }}
            onPress={() => onChange(value)}
            style={[styles.button, lit && styles.lit]}
          >
            <Text style={[styles.label, lit && styles.labelLit]}>{value}</Text>
          </Pressable>
        );
      })}
      <Text style={styles.unit}>RPM</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pair: { alignItems: 'center', gap: 6 },
  button: {
    width: 52,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.edge,
    backgroundColor: Colors.glass,
  },
  lit: { borderColor: Colors.accent },
  label: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.dim },
  labelLit: { color: Colors.accent },
  unit: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    letterSpacing: 2,
    color: Colors.faint,
  },
});
