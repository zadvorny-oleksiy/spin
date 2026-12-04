import { GROOVE_IN, GROOVE_OUT } from '@/player/geometry';

/*
 * The tonearm in record units (the record's radius is 1, the spindle
 * at the origin, y down). The arm turns about its pivot; the needle
 * is `LENGTH` from it. Like a real arm it is a little longer than the
 * pivot's distance from the spindle (the "overhang"), so it can reach
 * the run-out but sweeps across the record in a shallow arc.
 */
export const PIVOT = { x: 1.13, y: -0.82 };
/** Pivot to spindle. */
export const MOUNT = Math.hypot(PIVOT.x, PIVOT.y);
/** Pivot to needle: the mount plus 0.12 of overhang (18 mm). */
export const LENGTH = MOUNT + 0.12;

/** At rest the arm points straight down, off the record. */
export const REST = Math.PI / 2;

/** The direction from the pivot to the spindle. */
const TO_SPINDLE = Math.atan2(-PIVOT.y, -PIVOT.x);

/** Where the needle is when the arm points at `angle` (radians). */
export function needleAt(angle: number) {
  'worklet';
  return {
    x: PIVOT.x + Math.cos(angle) * LENGTH,
    y: PIVOT.y + Math.sin(angle) * LENGTH,
  };
}

/** How far from the spindle the needle is at `angle`. */
export function radiusAt(angle: number) {
  'worklet';
  const { x, y } = needleAt(angle);
  return Math.hypot(x, y);
}

/**
 * The arm's angle that puts the needle at radius `r`: the triangle
 * spindle–pivot–needle has sides MOUNT, LENGTH and r, so the law of
 * cosines gives the angle at the pivot,
 *
 *   r² = MOUNT² + LENGTH² − 2·MOUNT·LENGTH·cos θ
 *
 * and the arm points θ short of the spindle (on the rest's side).
 */
export function angleFor(r: number) {
  'worklet';
  const cos =
    (MOUNT * MOUNT + LENGTH * LENGTH - r * r) / (2 * MOUNT * LENGTH);
  const theta = Math.acos(Math.max(-1, Math.min(1, cos)));
  return TO_SPINDLE - theta;
}

/** The groove spirals in evenly: time → radius, a straight line. */
export function radiusFor(position: number, duration: number) {
  'worklet';
  const t = duration > 0 ? position / duration : 0;
  return GROOVE_OUT - (GROOVE_OUT - GROOVE_IN) * t;
}

/** …and back: radius → time, kept within the track. */
export function positionFor(r: number, duration: number) {
  'worklet';
  const t = (GROOVE_OUT - r) / (GROOVE_OUT - GROOVE_IN);
  return Math.max(0, Math.min(1, t)) * duration;
}

/** The arm's angle while it plays `position` of a `duration` track. */
export function armAngleFor(position: number, duration: number) {
  'worklet';
  return angleFor(radiusFor(position, duration));
}

/** The arm can't swing past the label: there it would hit the spindle. */
export const INNERMOST = angleFor(GROOVE_IN - 0.04);

/** Where a dropped needle lands, by its radius. */
export type Landing = 'groove' | 'rest';

/**
 * A needle let go over the music lands in the groove; anywhere else
 * the arm goes back to its rest. A little past the lead-in still
 * counts — it slides into the first groove.
 */
export function landingFor(r: number): Landing {
  'worklet';
  return r <= GROOVE_OUT + 0.04 ? 'groove' : 'rest';
}

/** Clamps a dragged arm between its rest and the label. */
export function clampArm(angle: number) {
  'worklet';
  return Math.max(REST, Math.min(INNERMOST, angle));
}

/** Is a touch (record units) on the arm's head? */
export function onHead(x: number, y: number, angle: number, reach = 0.24) {
  'worklet';
  const needle = needleAt(angle);
  return Math.hypot(x - needle.x, y - needle.y) <= reach;
}

/** The direction from the pivot to a touch: where the arm would point. */
export function angleTowards(x: number, y: number) {
  'worklet';
  return Math.atan2(y - PIVOT.y, x - PIVOT.x);
}
