/** Space between things, and around the screen. */
export const GAP = 12;
/** The controls under the player in portrait (two rows). */
const CONTROLS = 190;

export type ScreenLayout = {
  landscape: boolean;
  /** The plinth's side. */
  deck: number;
  /** A sleeve's side on the shelf. */
  sleeve: number;
  /** The side column's width in landscape. */
  column: number;
  /** Where a record slides off to, from the spindle (points). */
  shelf: { x: number; y: number };
};

/**
 * One adaptive layout. A phone in portrait: the shelf, the player and
 * the controls in a column. An iPad in landscape: the player as big
 * as the height allows, the shelf and the controls in a column beside
 * it. `top` / `bottom` are the safe-area insets.
 */
export function screenLayout(
  width: number,
  height: number,
  top: number,
  bottom: number,
): ScreenLayout {
  const landscape = width > height;
  if (!landscape) {
    const byWidth = width - GAP * 2;
    const sleeve = (byWidth - GAP * 2) / 3;
    // Shelf (with the records peeking out) + gaps + controls.
    const rest = top + bottom + sleeve * 1.14 + CONTROLS + GAP * 4;
    const deck = Math.min(byWidth, height - rest);
    return {
      landscape,
      deck,
      sleeve,
      column: byWidth,
      shelf: { x: 0, y: -deck * 0.55 },
    };
  }
  const column = Math.min(420, Math.max(300, width * 0.3));
  const deck = Math.min(
    height - top - bottom - GAP * 4,
    width - column - GAP * 6,
  );
  return {
    landscape,
    deck,
    sleeve: (column - GAP * 2) / 3,
    column,
    shelf: { x: deck * 0.6, y: -deck * 0.25 },
  };
}
