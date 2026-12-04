import { approach, RADIANS_PER_SECOND } from './motor';

/**
 * A finger on the record. The record sticks to it: however far the
 * finger turns about the spindle, the record turns as far. Its speed
 * — and so the sound's — is that turn per second.
 */

/** Let go, the record catches up with the platter: 0 → 1 in 0.25 s. */
export const SLIP = 4;
/** The finger's speed is smoothed over about this long (s). */
export const SMOOTHING = 0.03;

/** A touch's angle about the spindle (record units, y down). */
export function angleOf(x: number, y: number) {
  'worklet';
  return Math.atan2(y, x);
}

/**
 * The short way between two angles: −π … π. A finger crossing the
 * left of the spindle jumps from π to −π; this keeps it one step.
 */
export function unwrap(delta: number) {
  'worklet';
  const turn = Math.PI * 2;
  let d = delta % turn;
  if (d > Math.PI) d -= turn;
  if (d <= -Math.PI) d += turn;
  return d;
}

export type Hold = {
  /** Is a finger holding the record? */
  held: boolean;
  /** The finger's last angle about the spindle. */
  angle: number;
  /** How far it has turned since the last frame (radians). */
  turned: number;
};

/** The finger lands at `angle`: the record stops under it. */
export function grab(hold: Hold, angle: number) {
  'worklet';
  hold.held = true;
  hold.angle = angle;
  hold.turned = 0;
}

/** The finger moves to `angle`: collect the turn for the next frame. */
export function drag(hold: Hold, angle: number) {
  'worklet';
  if (!hold.held) return;
  hold.turned += unwrap(angle - hold.angle);
  hold.angle = angle;
}

export function release(hold: Hold) {
  'worklet';
  hold.held = false;
  hold.turned = 0;
}

/** Radians of record → seconds of music. */
export function secondsFor(radians: number) {
  'worklet';
  return radians / RADIANS_PER_SECOND;
}

/**
 * One frame of the record. Held: it moves exactly as far as the
 * finger did (`moved`, in seconds of music) and its speed follows the
 * finger, smoothed so a jittery finger doesn't buzz. Free: it catches
 * up with the platter, slipping on the mat.
 */
export function stepRecord(
  record: { speed: number },
  hold: Hold,
  platter: number,
  dt: number,
) {
  'worklet';
  if (!hold.held) {
    record.speed = approach(record.speed, platter, SLIP * dt);
    return record.speed * dt;
  }
  const moved = secondsFor(hold.turned);
  hold.turned = 0;
  const finger = dt > 0 ? moved / dt : 0;
  const k = 1 - Math.exp(-dt / SMOOTHING);
  record.speed += (finger - record.speed) * k;
  return moved;
}
