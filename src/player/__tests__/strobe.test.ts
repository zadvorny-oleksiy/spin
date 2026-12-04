import {
  degreesPerFrame,
  radiansPerSecond,
  RPM_33,
  RPM_45,
  strobeDots,
} from '../strobe';

describe('strobe dots', () => {
  it('needs 108 dots for 33⅓ and 80 for 45 on a 60 Hz screen', () => {
    expect(strobeDots(RPM_33)).toBe(108);
    expect(strobeDots(RPM_45)).toBe(80);
  });

  it('turns exactly one dot spacing per frame at the right speed', () => {
    for (const rpm of [RPM_33, RPM_45]) {
      const spacing = 360 / strobeDots(rpm);
      expect(degreesPerFrame(rpm)).toBeCloseTo(spacing, 6);
    }
  });

  it('drifts when the speed is off', () => {
    const spacing = 360 / strobeDots(RPM_33);
    const slow = degreesPerFrame(RPM_33 * 0.99);
    expect(Math.abs(slow - spacing)).toBeGreaterThan(0.03);
  });

  it('converts RPM to radians per second', () => {
    expect(radiansPerSecond(60)).toBeCloseTo(2 * Math.PI);
    expect(radiansPerSecond(RPM_33)).toBeCloseTo(3.4907, 4);
  });
});
