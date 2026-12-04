import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import {
  GestureDetector,
  GestureStateManager,
  useManualGesture,
} from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getDeck } from '@/audio/use-deck';
import { StartStop } from '@/components/controls/start-stop';
import { ArmHandle } from '@/components/deck/arm-handle';
import { Turntable } from '@/components/deck/turntable';
import { RateOverlay } from '@/components/rate-overlay';
import { Shelf } from '@/components/shelf/shelf';
import { useLiveString } from '@/components/use-live-string';
import { DEMO_RECORD, type RecordId, SHOW_RATE } from '@/config';
import { Colors, Fonts } from '@/constants/theme';
import { deckLayout } from '@/player/geometry';
import { SLIDE, usePlayer } from '@/player/use-player';
import { recordById, RECORDS } from '@/records/records';

const GAP = 12;

export default function Player() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const size = width - GAP * 2;
  const sleeve = (size - GAP * 2) / 3;
  const layout = useMemo(() => deckLayout(size), [size]);
  const [on, setOn] = useState(false);
  /** The sleeve tapped last… */
  const [chosen, setChosen] = useState<RecordId>(
    DEMO_RECORD ?? RECORDS[0].id,
  );
  /** …and the record on the platter (it follows after a slide). */
  const [onPlatter, setOnPlatter] = useState(chosen);

  const player = usePlayer(layout, {
    rate: (rate, position) => getDeck().follow(rate, position),
    drop: (position) => getDeck().drop(position),
    lift: () => getDeck().lift(),
    end: () => {
      getDeck().lift();
      setOn(false);
    },
  });

  const time = useLiveString(player.time, '0:00 / 0:00');

  const play = (id: RecordId) => {
    getDeck()
      .load(recordById(id).file)
      .then((seconds) => seconds !== null && player.load(seconds));
  };

  useEffect(() => {
    play(onPlatter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** A sleeve tapped: the record on the platter goes, the new one comes. */
  const choose = (id: RecordId) => {
    if (id === chosen) return;
    setChosen(id);
    player.eject();
    play(id);
    setTimeout(() => {
      setOnPlatter(id);
      player.insert();
    }, SLIDE);
  };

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
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top + GAP, paddingBottom: insets.bottom },
      ]}
    >
      <Shelf current={chosen} size={sleeve} onChoose={choose} />
      <GestureDetector gesture={touch}>
        <View testID="record">
          <Turntable
            size={size}
            platterAngle={player.platterAngle}
            recordAngle={player.recordAngle}
            armAngle={player.armAngle}
            lift={player.lift}
            record={recordById(onPlatter)}
            away={player.away}
            shelf={{ x: 0, y: -size * 0.5 }}
          />
          <ArmHandle layout={layout} armAngle={player.armAngle} />
        </View>
      </GestureDetector>
      <View style={styles.controls}>
        <StartStop on={on} onPress={toggle} />
        <Text style={styles.time}>{time}</Text>
      </View>
      {SHOW_RATE && <RateOverlay rate={player.rate} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    gap: 20,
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
