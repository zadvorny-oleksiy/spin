import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

import { NoiseToggle } from './noise-toggle';
import { type Rpm, SpeedSwitch } from './speed-switch';
import { StartStop } from './start-stop';
import { VolumeKnob } from './volume-knob';

type Props = {
  title: string;
  time: string;
  on: boolean;
  onStartStop: () => void;
  rpm: Rpm;
  onRpm: (rpm: Rpm) => void;
  volume: number;
  onVolume: (level: number) => void;
  onVolumeSettle: (level: number) => void;
  noise: boolean;
  onNoise: () => void;
};

/** What's playing, then the buttons: start, speed, volume, noise. */
export function Panel(props: Props) {
  return (
    <View style={styles.panel}>
      <View style={styles.now}>
        <Text style={styles.title} numberOfLines={1}>
          {props.title}
        </Text>
        <Text style={styles.time}>{props.time}</Text>
      </View>
      <View style={styles.row}>
        <StartStop on={props.on} onPress={props.onStartStop} />
        <SpeedSwitch rpm={props.rpm} onChange={props.onRpm} />
        <VolumeKnob
          level={props.volume}
          onChange={props.onVolume}
          onSettle={props.onVolumeSettle}
        />
      </View>
      <NoiseToggle on={props.noise} onPress={props.onNoise} />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { alignItems: 'center', gap: 14 },
  now: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
  },
  title: { fontFamily: Fonts.semiBold, fontSize: 20, color: Colors.text },
  time: {
    fontFamily: Fonts.regular,
    fontSize: 17,
    color: Colors.dim,
    fontVariant: ['tabular-nums'],
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 28 },
});
