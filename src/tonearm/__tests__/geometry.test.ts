import { GROOVE_IN, GROOVE_OUT, PLATTER } from '@/player/geometry';

import {
  angleFor,
  angleTowards,
  armAngleFor,
  clampArm,
  INNERMOST,
  landingFor,
  LENGTH,
  MOUNT,
  needleAt,
  onHead,
  PIVOT,
  positionFor,
  radiusAt,
  radiusFor,
  REST,
} from '../geometry';

describe('the tonearm', () => {
  it('is a little longer than its pivot is from the spindle', () => {
    expect(LENGTH - MOUNT).toBeCloseTo(0.12);
  });

  it('rests off the platter', () => {
    expect(radiusAt(REST)).toBeGreaterThan(PLATTER);
  });

  it('puts the needle at any radius of the music', () => {
    for (let r = GROOVE_IN; r <= GROOVE_OUT; r += 0.05) {
      expect(radiusAt(angleFor(r))).toBeCloseTo(r, 6);
    }
  });

  it('swings inwards as the angle grows, in a shallow arc', () => {
    const outer = angleFor(GROOVE_OUT);
    const inner = angleFor(GROOVE_IN);
    expect(outer).toBeGreaterThan(REST);
    expect(inner).toBeGreaterThan(outer);
    const sweep = ((inner - outer) * 180) / Math.PI;
    expect(sweep).toBeGreaterThan(15);
    expect(sweep).toBeLessThan(30);
  });

  it('stops short of the label', () => {
    expect(radiusAt(INNERMOST)).toBeLessThan(GROOVE_IN);
    expect(clampArm(INNERMOST + 0.3)).toBe(INNERMOST);
    expect(clampArm(REST - 0.3)).toBe(REST);
  });
});

describe('position and radius', () => {
  const duration = 188;

  it('starts at the lead-in and ends at the run-out', () => {
    expect(radiusFor(0, duration)).toBeCloseTo(GROOVE_OUT);
    expect(radiusFor(duration, duration)).toBeCloseTo(GROOVE_IN);
  });

  it('spirals in evenly', () => {
    const quarter = radiusFor(duration / 4, duration);
    const half = radiusFor(duration / 2, duration);
    expect(GROOVE_OUT - quarter).toBeCloseTo(quarter - half);
  });

  it('turns a radius back into the same position', () => {
    for (const t of [0, 30, 94, 150, 188]) {
      expect(positionFor(radiusFor(t, duration), duration)).toBeCloseTo(t);
    }
  });

  it('keeps a position inside the track', () => {
    expect(positionFor(1.2, duration)).toBe(0);
    expect(positionFor(0.2, duration)).toBe(duration);
  });

  it('moves the arm inwards as the music plays', () => {
    expect(armAngleFor(100, duration)).toBeGreaterThan(
      armAngleFor(10, duration),
    );
  });
});

describe('touching the arm', () => {
  it('lands in the groove over the music, else goes back to rest', () => {
    expect(landingFor(0.7)).toBe('groove');
    expect(landingFor(GROOVE_OUT + 0.02)).toBe('groove');
    expect(landingFor(1.15)).toBe('rest');
  });

  it('finds the head near the needle only', () => {
    const needle = needleAt(REST);
    expect(onHead(needle.x, needle.y, REST)).toBe(true);
    expect(onHead(needle.x + 0.1, needle.y - 0.1, REST)).toBe(true);
    expect(onHead(0, 0, REST)).toBe(false);
  });

  it('points the arm at a touch', () => {
    const needle = needleAt(1.9);
    expect(angleTowards(needle.x, needle.y)).toBeCloseTo(1.9);
    expect(angleTowards(PIVOT.x, PIVOT.y + 1)).toBeCloseTo(REST);
  });
});
