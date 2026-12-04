import { GAP, screenLayout } from '../screen';

describe('the screen layout', () => {
  it('stacks shelf, player and controls on a phone in portrait', () => {
    // iPhone 17 Pro: 402 × 874, insets 62 / 34.
    const phone = screenLayout(402, 874, 62, 34);
    expect(phone.landscape).toBe(false);
    expect(phone.deck).toBe(402 - GAP * 2);
    expect(phone.sleeve * 3 + GAP * 2).toBeCloseTo(phone.deck);
    expect(phone.shelf.y).toBeLessThan(0);
  });

  it('shrinks the player on a short phone so everything fits', () => {
    const short = screenLayout(375, 667, 20, 0);
    const used = 20 + short.sleeve * 1.14 + short.deck + 190 + GAP * 4;
    expect(used).toBeLessThanOrEqual(667);
    expect(short.deck).toBeLessThan(375 - GAP * 2);
  });

  it('puts the player beside a column on an iPad in landscape', () => {
    // iPad Pro 13": 1376 × 1032, insets 24 / 20.
    const pad = screenLayout(1376, 1032, 24, 20);
    expect(pad.landscape).toBe(true);
    expect(pad.deck).toBeLessThanOrEqual(1032 - 24 - 20 - GAP * 4);
    expect(pad.deck).toBeGreaterThan(850);
    expect(pad.deck + pad.column + GAP * 6).toBeLessThanOrEqual(1376);
    expect(pad.sleeve * 3 + GAP * 2).toBeCloseTo(pad.column);
    expect(pad.shelf.x).toBeGreaterThan(0);
  });

  it('keeps the column readable on a small iPad', () => {
    const mini = screenLayout(1133, 744, 24, 20);
    expect(mini.column).toBeGreaterThanOrEqual(300);
    expect(mini.deck + mini.column + GAP * 6).toBeLessThanOrEqual(1133);
  });
});
