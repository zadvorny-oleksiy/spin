import {
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { type Motor, RADIANS_PER_SECOND, stepMotor } from '@/motion/motor';
import {
  angleOf,
  drag,
  grab,
  type Hold,
  release,
  stepRecord,
} from '@/motion/scratch';
import {
  angleFor,
  angleTowards,
  armAngleFor,
  clampArm,
  landingFor,
  onHead,
  positionFor,
  radiusAt,
  REST,
} from '@/tonearm/geometry';
import { GROOVE_IN, GROOVE_OUT, type Layout, toUnits } from './geometry';
import { clock } from './time';

/** What the sound needs to hear about, sent to the JS thread. */
export type Sound = {
  /** The record's speed — the playbackRate — at `position` (s). */
  rate: (rate: number, position: number) => void;
  /** The needle landed in the groove at `position` seconds. */
  drop: (position: number) => void;
  /** The needle left the groove. */
  lift: () => void;
  /** The needle ran off the end of the music. */
  end: () => void;
};

/** A new rate is sent only when it changed by more than this. */
const QUIET = 0.0005;
/** The needle is in the groove once the arm is this low. */
const TOUCHING = 0.02;
/** The cue lever: a soft spring down, a quick lift up. */
const LOWER = { duration: 750, dampingRatio: 0.9 };
const RAISE = { duration: 160 };
/** A record slides off the platter in this long (ms). */
export const SLIDE = 380;

/** What a finger is holding. */
type Grip = 'none' | 'arm' | 'record';

/**
 * The turntable's physics, on the UI thread, once a frame: the motor
 * speeds up or down, the platter and the record turn, and while the
 * needle is in the groove the music moves on by the record's speed —
 * and the arm follows it inwards. That one speed is also the sound's
 * playbackRate.
 */
export function usePlayer(layout: Layout, sound: Sound) {
  const motor = useSharedValue<Motor>({ on: false, nominal: 1, speed: 0 });
  /** The record: its speed (= the playbackRate while the needle plays). */
  const record = useSharedValue({ speed: 0 });
  /** A finger holding the record. */
  const hold = useSharedValue<Hold>({ held: false, angle: 0, turned: 0 });
  /** Seconds into the track, where the needle is. */
  const position = useSharedValue(0);
  /** The track's length (s); 0 until it is decoded. */
  const length = useSharedValue(0);
  /** Is the needle in the groove? */
  const needle = useSharedValue(false);
  const platterAngle = useSharedValue(0);
  const recordAngle = useSharedValue(0);
  /** The tonearm: its angle about the pivot, and how high it is. */
  const armAngle = useSharedValue(REST);
  const lift = useSharedValue(0);
  /** The radius the arm is coming down onto, or −1. */
  const landing = useSharedValue(-1);
  const grip = useSharedValue<Grip>('none');
  const gripOffset = useSharedValue(0);
  /** The rate the sound was last told. */
  const rate = useSharedValue(0);
  /** 0: the record is on the platter … 1: it's off to the shelf. */
  const away = useSharedValue(0);

  useFrameCallback((frame) => {
    // A long hitch (the app in the background) counts as one frame.
    const dt = Math.min(frame.timeSincePreviousFrame ?? 16, 64) / 1000;
    const m = motor.value;
    stepMotor(m, dt);
    platterAngle.value += m.speed * RADIANS_PER_SECOND * dt;
    // The record rides the platter — or a finger. `moved` is how far,
    // in seconds of music; it turns the record and moves the needle.
    const rec = record.value;
    const moved = stepRecord(rec, hold.value, m.speed, dt);
    recordAngle.value += moved * RADIANS_PER_SECOND;

    // The arm coming down touches the record: the music starts there.
    if (landing.value >= 0 && lift.value <= TOUCHING) {
      position.value = positionFor(landing.value, length.value);
      landing.value = -1;
      needle.value = true;
      scheduleOnRN(sound.drop, position.value);
    }

    let heard = 0;
    if (needle.value) {
      position.value += moved;
      if (position.value <= 0) {
        // Pulled back past the start: the needle waits at the lead-in.
        position.value = 0;
      } else if (position.value >= length.value) {
        // The run-out: the arm goes home and the motor stops.
        position.value = length.value;
        needle.value = false;
        m.on = false;
        scheduleOnRN(sound.end);
        lift.value = withSequence(
          withTiming(1, RAISE),
          withDelay(900, withTiming(0, { duration: 400 })),
        );
        armAngle.value = withDelay(200, withTiming(REST, { duration: 800 }));
      } else {
        heard = rec.speed;
      }
      if (needle.value) {
        armAngle.value = armAngleFor(position.value, length.value);
      }
    }
    if (
      Math.abs(heard - rate.value) > QUIET ||
      (heard === 0) !== (rate.value === 0)
    ) {
      rate.value = heard;
      scheduleOnRN(sound.rate, heard, position.value);
    }
  });

  /**
   * A finger lands (points on the plinth): on the arm's head it holds
   * the arm, on the record it holds the record. Anything else is not
   * ours.
   */
  const touchDown = (x: number, y: number) => {
    'worklet';
    const u = toUnits(layout, x, y);
    if (!onHead(u.x, u.y, armAngle.value)) {
      if (Math.hypot(u.x, u.y) > 1) return false;
      grip.set('record');
      hold.modify((h) => {
        'worklet';
        grab(h, angleOf(u.x, u.y));
        return h;
      });
      return true;
    }
    grip.set('arm');
    gripOffset.set(armAngle.value - angleTowards(u.x, u.y));
    // Picking the arm up stops the music.
    landing.set(-1);
    if (needle.value) {
      needle.set(false);
      scheduleOnRN(sound.lift);
    }
    lift.set(withTiming(1, RAISE));
    return true;
  };

  const touchMove = (x: number, y: number) => {
    'worklet';
    const u = toUnits(layout, x, y);
    if (grip.value === 'record') {
      hold.modify((h) => {
        'worklet';
        drag(h, angleOf(u.x, u.y));
        return h;
      });
      return;
    }
    if (grip.value !== 'arm') return;
    armAngle.set(clampArm(angleTowards(u.x, u.y) + gripOffset.value));
  };

  /** Let go: the arm comes down into the groove, or goes home. */
  const touchUp = () => {
    'worklet';
    if (grip.value === 'record') {
      grip.set('none');
      hold.modify((h) => {
        'worklet';
        release(h);
        return h;
      });
      return;
    }
    if (grip.value !== 'arm') return;
    grip.set('none');
    const r = radiusAt(armAngle.value);
    if (landingFor(r) === 'groove' && length.value > 0) {
      const into = Math.max(GROOVE_IN, Math.min(GROOVE_OUT, r));
      armAngle.set(withTiming(angleFor(into), { duration: 120 }));
      landing.set(into);
      lift.set(withSpring(0, LOWER));
    } else {
      armAngle.set(withTiming(REST, { duration: 600 }));
      lift.set(withDelay(600, withTiming(0, { duration: 300 })));
    }
  };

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

  /** 33⅓ or 45: the motor's speed when on (it ramps there). */
  const setSpeed = (nominal: number) => {
    motor.modify((m) => {
      'worklet';
      m.nominal = nominal;
      return m;
    });
  };

  /**
   * Changing records: the arm lifts and goes home, the record slides
   * off towards the shelf (the deck goes quiet on the JS side).
   */
  const eject = () => {
    landing.set(-1);
    needle.set(false);
    length.set(0);
    position.set(0);
    if (armAngle.value !== REST) {
      lift.set(
        withSequence(
          withTiming(1, RAISE),
          withDelay(500, withTiming(0, { duration: 250 })),
        ),
      );
      armAngle.set(withDelay(120, withTiming(REST, { duration: 500 })));
    }
    away.set(withTiming(1, { duration: SLIDE }));
  };

  /** The new record slides onto the platter. */
  const insert = () => {
    away.set(withSpring(0, { duration: 700, dampingRatio: 0.8 }));
  };

  /** The record on the platter is a track of `seconds`. */
  const load = (seconds: number) => {
    length.set(seconds);
    position.set(0);
  };

  return {
    platterAngle,
    recordAngle,
    armAngle,
    lift,
    rate,
    away,
    time,
    eject,
    insert,
    setMotor,
    setSpeed,
    load,
    touchDown,
    touchMove,
    touchUp,
  };
}
