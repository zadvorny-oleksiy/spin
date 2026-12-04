import { levelAfter, pointerAngle, stepLevel, TRAVEL } from '../knob';

describe('the volume knob', () => {
  it('gets louder dragging up, quieter dragging down', () => {
    expect(levelAfter(0.5, -TRAVEL / 4)).toBeCloseTo(0.75);
    expect(levelAfter(0.5, TRAVEL / 4)).toBeCloseTo(0.25);
  });

  it('stops at silent and full', () => {
    expect(levelAfter(0.9, -TRAVEL)).toBe(1);
    expect(levelAfter(0.1, TRAVEL)).toBe(0);
  });

  it('points from 7 o’clock (silent) through 12 to 5 (full)', () => {
    expect((pointerAngle(0) * 180) / Math.PI).toBeCloseTo(-135);
    expect(pointerAngle(0.5)).toBe(0);
    expect((pointerAngle(1) * 180) / Math.PI).toBeCloseTo(135);
  });

  it('steps by a tenth for a screen reader', () => {
    expect(stepLevel(0.8, true)).toBe(0.9);
    expect(stepLevel(0.95, true)).toBe(1);
    expect(stepLevel(0.05, false)).toBe(0);
  });
});
