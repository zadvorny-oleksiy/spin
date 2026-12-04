import { radiansPerSecond, RPM_33 } from '@/player/strobe';

/**
 * Speeds are playback rates: 1 is the record turning at 33⅓ RPM and
 * the music at its own pitch. 45 RPM is 45 / 33⅓ = 1.35.
 */
export const SPEED_45 = 45 / RPM_33;

/** From rest to speed (and back) in this many seconds. */
export const SPIN_UP = 0.8;

/** Radians the record turns per second of music. */
export const RADIANS_PER_SECOND = radiansPerSecond(RPM_33);

/** Moves `value` towards `target` by at most `step`. */
export function approach(value: number, target: number, step: number) {
  'worklet';
  if (value < target) return Math.min(target, value + step);
  return Math.max(target, value - step);
}

export type Motor = {
  /** Is the motor switched on? */
  on: boolean;
  /** Its speed when on: 1 (33⅓) or 1.35 (45). */
  nominal: number;
  /** How fast the platter turns now. */
  speed: number;
};

/**
 * One frame of the motor: the platter speeds up or slows down at a
 * steady rate — from rest to speed in `SPIN_UP` seconds whatever the
 * speed — like a direct-drive turntable. The pitch of the music
 * slides with it: the "sag" when you press Stop.
 */
export function stepMotor(motor: Motor, dt: number) {
  'worklet';
  const target = motor.on ? motor.nominal : 0;
  const acceleration = motor.nominal / SPIN_UP;
  motor.speed = approach(motor.speed, target, acceleration * dt);
}
