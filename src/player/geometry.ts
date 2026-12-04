/**
 * The turntable in "record units": the record's radius is 1, the
 * spindle is at (0, 0). A 12-inch record is 150 mm across the radius,
 * so 0.1 here is 15 mm. `deckLayout` scales it into points.
 */

/** The platter reaches a little past the record: the strobe's edge. */
export const PLATTER = 1.09;
/** The paper label in the middle (≈ 50 mm of 150 mm). */
export const LABEL = 0.34;
/** The music is cut between these radii: lead-in to run-out. */
export const GROOVE_OUT = 0.96;
export const GROOVE_IN = 0.41;
/** The spindle's pin. */
export const SPINDLE = 0.025;

/** Where the record's centre sits on the plinth (fractions of it). */
const CENTER = { x: 0.43, y: 0.5 };
/** The record's radius as a fraction of the plinth's side. */
const RADIUS = 0.39;

export type Layout = {
  /** The plinth's side in points (it is a square). */
  size: number;
  /** The spindle in points, from the plinth's top left. */
  cx: number;
  cy: number;
  /** Points per record unit: the record's radius in points. */
  unit: number;
};

/** A square plinth of `size` points: where the record goes. */
export function deckLayout(size: number): Layout {
  return {
    size,
    cx: size * CENTER.x,
    cy: size * CENTER.y,
    unit: size * RADIUS,
  };
}

/** Record units → points on the plinth. */
export function toPoints(layout: Layout, x: number, y: number) {
  'worklet';
  return {
    x: layout.cx + x * layout.unit,
    y: layout.cy + y * layout.unit,
  };
}

/** Points on the plinth → record units. */
export function toUnits(layout: Layout, x: number, y: number) {
  'worklet';
  return {
    x: (x - layout.cx) / layout.unit,
    y: (y - layout.cy) / layout.unit,
  };
}
