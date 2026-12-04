import { seeded } from '@/player/random';

/** How loud the groove noise is: RMS, about −40 dB. */
export const NOISE_LEVEL = 0.01;
/** The loop's two ends are blended over this long (s). */
const SEAM = 0.05;

/**
 * The faint noise of a needle in an empty groove — a soft hiss, never
 * a crackle: seeded white noise through a gentle one-pole lowpass
 * (the hiss of vinyl is dull), scaled to `NOISE_LEVEL`. It loops, so
 * the last `SEAM` seconds fade into the first: no click at the join.
 */
export function grooveNoise(sampleRate: number, seconds: number, seed = 1) {
  const random = seeded(seed);
  const length = Math.round(sampleRate * seconds);
  const seam = Math.round(sampleRate * SEAM);
  const raw = new Float32Array(length + seam);
  // A one-pole lowpass at ~3 kHz.
  const k = 1 - Math.exp((-2 * Math.PI * 3000) / sampleRate);
  let y = 0;
  for (let i = 0; i < raw.length; i++) {
    y += (random() * 2 - 1 - y) * k;
    raw[i] = y;
  }
  // The tail beyond `length` fades out as the head fades in.
  const out = raw.slice(0, length);
  for (let i = 0; i < seam; i++) {
    const t = i / seam;
    out[i] = raw[i] * t + raw[length + i] * (1 - t);
  }
  let sum = 0;
  for (const v of out) sum += v * v;
  const gain = NOISE_LEVEL / Math.sqrt(sum / length);
  for (let i = 0; i < length; i++) out[i] *= gain;
  return out;
}
