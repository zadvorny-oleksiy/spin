import { DEFAULTS, parseSettings } from '../settings';

describe('parseSettings', () => {
  it('starts from the defaults when nothing is stored', () => {
    expect(parseSettings(null)).toEqual(DEFAULTS);
    expect(DEFAULTS).toEqual({ record: 'night-rain', volume: 0.8 });
  });

  it('reads what was stored', () => {
    const json = JSON.stringify({ record: 'warm-window', volume: 0.35 });
    expect(parseSettings(json)).toEqual({
      record: 'warm-window',
      volume: 0.35,
    });
  });

  it('falls back for each damaged or unknown part on its own', () => {
    expect(parseSettings('{"record":"jazz","volume":0.5}')).toEqual({
      record: 'night-rain',
      volume: 0.5,
    });
    expect(parseSettings('{"record":"slow-steps","volume":"loud"}')).toEqual({
      record: 'slow-steps',
      volume: 0.8,
    });
    expect(parseSettings('not json')).toEqual(DEFAULTS);
    expect(parseSettings('[1,2]')).toEqual(DEFAULTS);
  });

  it('keeps the volume between 0 and 1', () => {
    expect(parseSettings('{"volume":3}').volume).toBe(1);
    expect(parseSettings('{"volume":-1}').volume).toBe(0);
  });
});
