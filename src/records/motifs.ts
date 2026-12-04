import { seeded } from '@/player/random';

/*
 * The covers' motifs as plain shapes in a 1 × 1 square, so they can
 * be drawn at any size — and tested.
 */

export type Streak = { x: number; y: number; length: number };
export type Box = { x: number; y: number; w: number; h: number };

/** Night Rain: slanted streaks of rain, long and short. */
export function rain(seed: number, count = 34): Streak[] {
  const random = seeded(seed);
  const streaks: Streak[] = [];
  for (let i = 0; i < count; i++) {
    streaks.push({
      x: random(),
      y: random() * 0.62,
      length: 0.05 + random() * 0.12,
    });
  }
  return streaks;
}

/** The rain falls this much to the side for each unit down. */
export const RAIN_SLANT = 0.22;

/** Slow Steps: a staircase rising to the right, `count` treads. */
export function steps(count = 5): Box[] {
  const width = 0.8 / count;
  const rise = 0.42 / count;
  return Array.from({ length: count }, (_, i) => ({
    x: 0.1 + i * width,
    y: 0.62 - (i + 1) * rise,
    w: width,
    h: (i + 1) * rise,
  }));
}

/** Warm Window: a window of four panes, a frame around them. */
export function windowPanes(): Box[] {
  const left = 0.28;
  const top = 0.12;
  const pane = 0.2;
  const bar = 0.03;
  const panes: Box[] = [];
  for (const row of [0, 1]) {
    for (const col of [0, 1]) {
      panes.push({
        x: left + col * (pane + bar),
        y: top + row * (pane + bar),
        w: pane,
        h: pane,
      });
    }
  }
  return panes;
}
