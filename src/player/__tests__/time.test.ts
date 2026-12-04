import { clock, rateLabel } from '../time';

describe('clock', () => {
  it('shows minutes and two-digit seconds', () => {
    expect(clock(0)).toBe('0:00');
    expect(clock(9.9)).toBe('0:09');
    expect(clock(188)).toBe('3:08');
    expect(clock(-1)).toBe('0:00');
  });
});

describe('rateLabel', () => {
  it('shows the rate with a real minus and two decimals', () => {
    expect(rateLabel(1)).toBe('×1.00');
    expect(rateLabel(1.35)).toBe('×1.35');
    expect(rateLabel(-0.42)).toBe('×−0.42');
    expect(rateLabel(-0.001)).toBe('×0.00');
  });
});
