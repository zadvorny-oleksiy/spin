import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { getDeck } from '@/audio/use-deck';
import { StartStop } from '@/components/controls/start-stop';
import { Turntable } from '@/components/deck/turntable';
import { LiveText } from '@/components/live-text';
import { RateOverlay } from '@/components/rate-overlay';
import { SHOW_RATE } from '@/config';
import { Colors, Fonts } from '@/constants/theme';
import { usePlayer } from '@/player/use-player';
import { RECORDS } from '@/records/records';

export default function Player() {
  const { width } = useWindowDimensions();
  const size = width - 24;
  const [on, setOn] = useState(false);

  const player = usePlayer({
    rate: (rate) => getDeck().follow(rate),
    end: () => {
      getDeck().lift();
      setOn(false);
    },
  });

  // For now one record, with the needle at its start.
  useEffect(() => {
    getDeck()
      .load(RECORDS[0].file)
      .then((seconds) => {
        getDeck().drop(0);
        player.lower(0, seconds);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = () => {
    setOn(!on);
    player.setMotor(!on);
  };

  return (
    <View style={styles.screen}>
      <Turntable
        size={size}
        platterAngle={player.platterAngle}
        recordAngle={player.recordAngle}
      />
      <View style={styles.controls}>
        <StartStop on={on} onPress={toggle} />
        <LiveText text={player.time} style={styles.time} />
      </View>
      {SHOW_RATE && <RateOverlay rate={player.rate} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    backgroundColor: Colors.night,
  },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  time: {
    fontFamily: Fonts.regular,
    fontSize: 20,
    color: Colors.dim,
    fontVariant: ['tabular-nums'],
    minWidth: 110,
  },
});
