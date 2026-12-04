import { RADIANS_PER_SECOND } from '../motor';
import {
  angleOf,
  drag,
  grab,
  type Hold,
  release,
  secondsFor,
  SLIP,
  stepRecord,
  unwrap,
} from '../scratch';

const frame = 1 / 60;

function holding(): Hold {
  const hold = { held: false, angle: 0, turned: 0 };
  grab(hold, 0);
  return hold;
}

describe('angles about the spindle', () => {
  it('measures a touch from the right, clockwise (y is down)', () => {
    expect(angleOf(1, 0)).toBe(0);
    expect(angleOf(0, 1)).toBeCloseTo(Math.PI / 2);
  });

  it('takes the short way round', () => {
    expect(unwrap(0.1)).toBeCloseTo(0.1);
    expect(unwrap(2 * Math.PI - 0.1)).toBeCloseTo(-0.1);
    expect(unwrap(-2 * Math.PI + 0.1)).toBeCloseTo(0.1);
    expect(unwrap(Math.PI)).toBeCloseTo(Math.PI);
  });
});

describe('a finger on the record', () => {
  it('collects how far it turned, across the ±π seam', () => {
    const hold = { held: false, angle: 0, turned: 0 };
    grab(hold, 3.1);
    drag(hold, -3.1); // past π, a small step clockwise
    expect(hold.turned).toBeCloseTo(2 * Math.PI - 6.2);
  });

  it('ignores moves when nothing is held', () => {
    const hold = { held: false, angle: 0, turned: 0 };
    drag(hold, 1);
    expect(hold.turned).toBe(0);
  });

  it('turns a full turn into 1.8 s of music', () => {
    expect(secondsFor(2 * Math.PI)).toBeCloseTo(1.8);
    expect(secondsFor(RADIANS_PER_SECOND)).toBeCloseTo(1);
  });

  it('stops the record under a still finger', () => {
    const record = { speed: 1 };
    const hold = holding();
    let moved = 0;
    for (let i = 0; i < 30; i++) {
      moved += stepRecord(record, hold, 1, frame);
    }
    expect(moved).toBe(0);
    expect(Math.abs(record.speed)).toBeLessThan(0.01);
  });

  it('moves the record exactly as far as the finger', () => {
    const record = { speed: 0 };
    const hold = holding();
    drag(hold, 0.5);
    expect(stepRecord(record, hold, 1, frame)).toBeCloseTo(secondsFor(0.5));
  });

  it('plays backwards when the finger pulls back', () => {
    const record = { speed: 1 };
    const hold = holding();
    for (let i = 1; i <= 20; i++) {
      drag(hold, -i * 0.05);
      stepRecord(record, hold, 1, frame);
    }
    // 0.05 rad a frame is 3 rad/s: −0.86 × normal speed.
    expect(record.speed).toBeCloseTo(-3 / RADIANS_PER_SECOND, 1);
  });

  it('catches up with the platter when let go', () => {
    const record = { speed: 0 };
    const hold = holding();
    release(hold);
    const frames = Math.ceil((1 / SLIP) * 60) + 1;
    for (let i = 0; i < frames; i++) stepRecord(record, hold, 1, frame);
    expect(record.speed).toBe(1);
  });

  it('rides the platter when free', () => {
    const record = { speed: 1 };
    const hold = { held: false, angle: 0, turned: 0 };
    expect(stepRecord(record, hold, 1, frame)).toBeCloseTo(frame);
  });
});
