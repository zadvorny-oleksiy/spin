import { grooveNoise, NOISE_LEVEL } from '../groove-noise';

const rms = (a: Float32Array) =>
  Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);

describe('groove noise', () => {
  const rate = 48000;
  const noise = grooveNoise(rate, 2);

  it('is as long as asked and faint (about −40 dB)', () => {
    expect(noise.length).toBe(96000);
    expect(rms(noise)).toBeCloseTo(NOISE_LEVEL, 5);
  });

  it('never crackles: no sample stands far out of the hiss', () => {
    const peak = noise.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    expect(peak / NOISE_LEVEL).toBeLessThan(5);
  });

  it('loops without a click: the join steps no more than the rest', () => {
    let biggest = 0;
    for (let i = 1; i < noise.length; i++) {
      biggest = Math.max(biggest, Math.abs(noise[i] - noise[i - 1]));
    }
    const join = Math.abs(noise[0] - noise[noise.length - 1]);
    expect(join).toBeLessThanOrEqual(biggest);
  });

  it('is dull: neighbouring samples move together (a lowpass)', () => {
    let together = 0;
    for (let i = 1; i < noise.length; i++) together += noise[i] * noise[i - 1];
    expect(together / noise.length / NOISE_LEVEL ** 2).toBeGreaterThan(0.2);
  });

  it('is the same every time', () => {
    expect(grooveNoise(rate, 0.1)).toEqual(grooveNoise(rate, 0.1));
  });
});
