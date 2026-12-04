import { GROOVE_IN, GROOVE_OUT } from './geometry';
import { seeded } from './random';

export type Groove = { r: number; shade: number };

/**
 * The rings we draw for the grooves. A real record has ~200 turns per
 * centimetre — far too fine to see — so we draw `count` rings evenly
 * from the lead-in to the run-out, each a little lighter or darker:
 * loud passages are cut wider and catch more light. `shade` is 0…1.
 */
export function grooves(seed: number, count = 70): Groove[] {
  const random = seeded(seed);
  const rings: Groove[] = [];
  // A slow swell over the side, plus a little noise per ring.
  const phase = random() * Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const r = GROOVE_OUT - (GROOVE_OUT - GROOVE_IN) * t;
    const swell = 0.5 + 0.5 * Math.sin(phase + t * Math.PI * 5);
    const shade = Math.min(1, 0.25 + 0.45 * swell + 0.3 * random());
    rings.push({ r, shade });
  }
  return rings;
}
