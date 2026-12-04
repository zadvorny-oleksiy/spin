import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  GestureDetector,
  GestureStateManager,
  useManualGesture,
} from 'react-native-gesture-handler';

import { getDeck } from '@/audio/use-deck';
import { StartStop } from '@/components/controls/start-stop';
import { ArmHandle } from '@/components/deck/arm-handle';
import { Turntable } from '@/components/deck/turntable';
import { LiveText } from '@/components/live-text';
import { RateOverlay } from '@/components/rate-overlay';
import { SHOW_RATE } from '@/config';
import { Colors, Fonts } from '@/constants/theme';
import { deckLayout } from '@/player/geometry';
import { usePlayer } from '@/player/use-player';
import { RECORDS } from '@/records/records';

export default function Player() {
  const { width } = useWindowDimensions();
  const size = width - 24;
  const layout = useMemo(() => deckLayout(size), [size]);
  const [on, setOn] = useState(false);

  const player = usePlayer(layout, {
    rate: (rate, position) => getDeck().follow(rate, position),
    drop: (position) => getDeck().drop(position),
    lift: () => getDeck().lift(),
    end: () => {
      getDeck().lift();
      setOn(false);
    },
  });

  // For now one record, the arm at rest beside it.
  useEffect(() => {
    getDeck()
      .load(RECORDS[0].file)
      .then((seconds) => player.load(seconds));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = () => {
    setOn(!on);
    player.setMotor(!on);
  };

  // One finger on the turntable, followed on the UI thread.
  const touch = useManualGesture({
    onTouchesDown: (event) => {
      const [finger] = event.changedTouches;
      if (event.numberOfTouches > 1 || !finger) return;
      if (player.touchDown(finger.x, finger.y)) {
        GestureStateManager.activate(event.handlerTag);
      } else {
        GestureStateManager.fail(event.handlerTag);
      }
    },
    onTouchesMove: (event) => {
      const [finger] = event.allTouches;
      if (finger) player.touchMove(finger.x, finger.y);
    },
    onTouchesUp: (event) => {
      // The last finger is up (counted as gone or not, by platform).
      if (event.numberOfTouches <= event.changedTouches.length) {
        player.touchUp();
        GestureStateManager.deactivate(event.handlerTag);
      }
    },
    onTouchesCancel: () => player.touchUp(),
  });

  return (
    <View style={styles.screen}>
      <GestureDetector gesture={touch}>
        <View testID="record">
          <Turntable
            size={size}
            platterAngle={player.platterAngle}
            recordAngle={player.recordAngle}
            armAngle={player.armAngle}
            lift={player.lift}
          />
          <ArmHandle layout={layout} armAngle={player.armAngle} />
        </View>
      </GestureDetector>
      <View style={styles.controls}>
        <StartStop on={on} onPress={toggle} />
        <LiveText
          text={player.time}
          initial="0:00 / 0:00"
          style={styles.time}
        />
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
