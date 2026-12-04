import {
  approach,
  type Motor,
  RADIANS_PER_SECOND,
  SPEED_45,
  SPIN_UP,
  stepMotor,
} from '../motor';

/** Runs the motor for `seconds` at 60 frames a second. */
function run(motor: Motor, seconds: number) {
  const frames = Math.round(seconds * 60);
  const speeds = [];
  for (let i = 0; i < frames; i++) {
    stepMotor(motor, 1 / 60);
    speeds.push(motor.speed);
  }
  return speeds;
}

describe('approach', () => {
  it('moves up or down by at most a step, never past the target', () => {
    expect(approach(0, 1, 0.25)).toBe(0.25);
    expect(approach(1, 0, 0.25)).toBe(0.75);
    expect(approach(0.9, 1, 0.25)).toBe(1);
    expect(approach(0.1, 0, 0.25)).toBe(0);
  });
});

describe('the motor', () => {
  it('spins up from rest to 33⅓ in 0.8 s', () => {
    const motor = { on: true, nominal: 1, speed: 0 };
    const speeds = run(motor, SPIN_UP);
    expect(speeds[speeds.length - 1]).toBeCloseTo(1);
    expect(speeds[23]).toBeLessThan(1);
  });

  it('speeds up evenly — the pitch rises in a straight line', () => {
    const motor = { on: true, nominal: 1, speed: 0 };
    const speeds = run(motor, 0.5);
    const steps = speeds.map((s, i) => s - (speeds[i - 1] ?? 0));
    for (const step of steps) expect(step).toBeCloseTo(1 / 48);
  });

  it('slows to a stop in the same time when switched off', () => {
    const motor = { on: false, nominal: 1, speed: 1 };
    const speeds = run(motor, SPIN_UP + 0.02);
    expect(speeds[speeds.length - 1]).toBe(0);
    expect(speeds[speeds.length - 3]).toBeGreaterThan(0);
  });

  it('reaches 45 in the same 0.8 s', () => {
    const motor = { on: true, nominal: SPEED_45, speed: 0 };
    const speeds = run(motor, SPIN_UP);
    expect(speeds[speeds.length - 1]).toBeCloseTo(SPEED_45);
  });

  it('runs 45 RPM 1.35 times faster than 33⅓', () => {
    expect(SPEED_45).toBeCloseTo(1.35);
  });

  it('stays put when it is at speed', () => {
    const motor = { on: true, nominal: 1, speed: 1 };
    run(motor, 2);
    expect(motor.speed).toBe(1);
  });

  it('turns the record 3.49 rad in a second of music', () => {
    expect(RADIANS_PER_SECOND).toBeCloseTo((2 * Math.PI) / 1.8);
  });
});
