import {
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { type Motor, RADIANS_PER_SECOND, stepMotor } from '@/motion/motor';

import { clock } from './time';

/** What the sound needs to hear about, sent to the JS thread. */
export type Sound = {
  /** The record's speed: the playbackRate. */
  rate: (rate: number) => void;
  /** The needle ran off the end of the music. */
  end: () => void;
};

/** A new rate is sent only when it changed by more than this. */
const QUIET = 0.0005;

/**
 * The turntable's physics, on the UI thread, once a frame: the motor
 * speeds up or down, the platter and the record turn, and while the
 * needle is in the groove the music moves on by the record's speed.
 * That one number is also the sound's playbackRate.
 */
export function usePlayer(sound: Sound) {
  const motor = useSharedValue<Motor>({ on: false, nominal: 1, speed: 0 });
  /** The record's speed (= the playbackRate while the needle plays). */
  const speed = useSharedValue(0);
  /** Seconds into the track, where the needle is. */
  const position = useSharedValue(0);
  /** Is the needle in the groove? */
  const needle = useSharedValue(false);
  const platterAngle = useSharedValue(0);
  const recordAngle = useSharedValue(0);
  /** The rate the sound was last told. */
  const rate = useSharedValue(0);
  /** The track's length (s). */
  const length = useSharedValue(0);

  useFrameCallback((frame) => {
    // A long hitch (the app in the background) counts as one frame.
    const dt = Math.min(frame.timeSincePreviousFrame ?? 16, 64) / 1000;
    const m = motor.value;
    stepMotor(m, dt);
    speed.value = m.speed;
    platterAngle.value += m.speed * RADIANS_PER_SECOND * dt;
    recordAngle.value += speed.value * RADIANS_PER_SECOND * dt;

    let heard = 0;
    if (needle.value) {
      position.value += speed.value * dt;
      if (position.value >= length.value) {
        // The run-out: the music is over.
        position.value = length.value;
        needle.value = false;
        m.on = false;
        scheduleOnRN(sound.end);
      } else {
        heard = speed.value;
      }
    }
    if (
      Math.abs(heard - rate.value) > QUIET ||
      (heard === 0) !== (rate.value === 0)
    ) {
      rate.value = heard;
      scheduleOnRN(sound.rate, heard);
    }
  });

  const time = useDerivedValue(
    () => `${clock(position.value)} / ${clock(length.value)}`,
  );

  /** Start / Stop: the motor on or off. */
  const setMotor = (on: boolean) => {
    motor.modify((m) => {
      'worklet';
      m.on = on;
      return m;
    });
  };

  /** The needle goes down at `at` seconds of a `seconds` long track. */
  const lower = (at: number, seconds: number) => {
    length.set(seconds);
    position.set(at);
    needle.set(true);
  };

  return {
    motor,
    speed,
    position,
    needle,
    platterAngle,
    recordAngle,
    rate,
    time,
    setMotor,
    lower,
  };
}
