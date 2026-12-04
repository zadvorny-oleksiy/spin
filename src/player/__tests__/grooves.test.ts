import { GROOVE_IN, GROOVE_OUT } from '../geometry';
import { grooves } from '../grooves';
import { seeded } from '../random';

describe('grooves', () => {
  const rings = grooves(7);

  it('runs from the lead-in to the run-out, inwards', () => {
    expect(rings[0].r).toBeCloseTo(GROOVE_OUT);
    expect(rings[rings.length - 1].r).toBeCloseTo(GROOVE_IN);
    for (let i = 1; i < rings.length; i++) {
      expect(rings[i].r).toBeLessThan(rings[i - 1].r);
    }
  });

  it('keeps every shade between 0 and 1', () => {
    for (const { shade } of rings) {
      expect(shade).toBeGreaterThanOrEqual(0);
      expect(shade).toBeLessThanOrEqual(1);
    }
  });

  it('draws the same record from the same seed', () => {
    expect(grooves(7)).toEqual(rings);
    expect(grooves(8)).not.toEqual(rings);
  });
});

describe('the seeded generator', () => {
  it('repeats itself and stays in [0, 1)', () => {
    const a = seeded(1);
    const b = seeded(1);
    for (let i = 0; i < 100; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});
