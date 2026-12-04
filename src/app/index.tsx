import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  GestureDetector,
  GestureStateManager,
  useManualGesture,
} from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getDeck } from '@/audio/use-deck';
import { Panel } from '@/components/controls/panel';
import type { Rpm } from '@/components/controls/speed-switch';
import { ArmHandle } from '@/components/deck/arm-handle';
import { Turntable } from '@/components/deck/turntable';
import { RateOverlay } from '@/components/rate-overlay';
import { Shelf } from '@/components/shelf/shelf';
import { useLiveString } from '@/components/use-live-string';
import { DEMO_RECORD, type RecordId, SHOW_RATE } from '@/config';
import { Colors } from '@/constants/theme';
import { SPEED_45 } from '@/motion/motor';
import { deckLayout } from '@/player/geometry';
import { GAP, screenLayout } from '@/player/screen';
import { SLIDE, usePlayer } from '@/player/use-player';
import { recordById } from '@/records/records';
import { DEFAULTS } from '@/settings/settings';
import { useSettings } from '@/settings/use-settings';

export default function Player() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const screen = screenLayout(width, height, insets.top, insets.bottom);
  const layout = useMemo(() => deckLayout(screen.deck), [screen.deck]);

  // A demo starts on its record at the default volume and saves nothing.
  const { settings, ready, change } = useSettings(
    DEMO_RECORD ? { ...DEFAULTS, record: DEMO_RECORD } : undefined,
  );
  const [on, setOn] = useState(false);
  const [rpm, setRpm] = useState<Rpm>(33);
  const [noise, setNoise] = useState(false);
  const [volume, setVolume] = useState(settings.volume);
  /** The sleeve tapped last… */
  const chosen = settings.record;
  /** …and the record on the platter (it follows after a slide). */
  const [onPlatter, setOnPlatter] = useState<RecordId | null>(null);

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

  // Once the settings are read: the last record on the platter, the
  // knob where it was left.
  const started = useRef(false);
  useEffect(() => {
    if (!ready || started.current) return;
    started.current = true;
    setOnPlatter(settings.record);
    setVolume(settings.volume);
    getDeck().setVolume(settings.volume);
    play(settings.record);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  /** A sleeve tapped: the record on the platter goes, the new one comes. */
  const choose = (id: RecordId) => {
    if (id === chosen) return;
    change({ record: id });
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

  const changeRpm = (next: Rpm) => {
    setRpm(next);
    player.setSpeed(next === 45 ? SPEED_45 : 1);
  };

  const turnVolume = (level: number) => {
    setVolume(level);
    getDeck().setVolume(level);
  };

  const toggleNoise = () => {
    getDeck().setGrooveNoise(!noise);
    setNoise(!noise);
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

  const record = recordById(onPlatter ?? chosen);
  const turntable = (
    <GestureDetector gesture={touch}>
      <View testID="record">
        <Turntable
          size={screen.deck}
          platterAngle={player.platterAngle}
          recordAngle={player.recordAngle}
          armAngle={player.armAngle}
          lift={player.lift}
          record={record}
          away={player.away}
          shelf={screen.shelf}
        />
        <ArmHandle layout={layout} armAngle={player.armAngle} />
      </View>
    </GestureDetector>
  );
  const shelf = (
    <Shelf current={chosen} size={screen.sleeve} onChoose={choose} />
  );
  const panel = (
    <Panel
      title={record.title}
      time={time}
      on={on}
      onStartStop={toggle}
      rpm={rpm}
      onRpm={changeRpm}
      volume={volume}
      onVolume={turnVolume}
      onVolumeSettle={(level) => change({ volume: level })}
      noise={noise}
      onNoise={toggleNoise}
    />
  );

  return (
    <View
      style={[
        styles.screen,
        screen.landscape && styles.landscape,
        { paddingTop: insets.top + GAP, paddingBottom: insets.bottom + GAP },
      ]}
    >
      {screen.landscape ? (
        <>
          {turntable}
          <View style={[styles.column, { width: screen.column }]}>
            {shelf}
            {panel}
          </View>
        </>
      ) : (
        <>
          {shelf}
          {turntable}
          {panel}
        </>
      )}
      {SHOW_RATE && <RateOverlay rate={player.rate} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    gap: GAP * 2,
    backgroundColor: Colors.night,
  },
  landscape: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: GAP * 3,
  },
  column: { alignItems: 'center', gap: GAP * 4 },
});
