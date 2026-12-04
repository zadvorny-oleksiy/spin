/**
 * The volume knob: a vertical drag turns it — up is louder. A drag of
 * `TRAVEL` points goes from silent to full, so it is fine enough to
 * set and quick enough to sweep.
 */
export const TRAVEL = 180;
/** The knob's pointer turns through 270°, from 7 o'clock to 5. */
export const SWEEP = (270 * Math.PI) / 180;

/** The level after dragging `dy` points (down is +) from `start`. */
export function levelAfter(start: number, dy: number) {
  'worklet';
  return Math.min(1, Math.max(0, start - dy / TRAVEL));
}

/** The pointer's angle for a level: −135° … +135° from straight up. */
export function pointerAngle(level: number) {
  'worklet';
  return (level - 0.5) * SWEEP;
}

/** A screen reader's step up or down. */
export function stepLevel(level: number, up: boolean) {
  return Math.min(
    1,
    Math.max(0, Math.round((level + (up ? 0.1 : -0.1)) * 10) / 10),
  );
}
