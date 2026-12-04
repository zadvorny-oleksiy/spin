import {
  deckLayout,
  GROOVE_IN,
  GROOVE_OUT,
  LABEL,
  PLATTER,
  toPoints,
  toUnits,
} from '../geometry';

describe('the turntable layout', () => {
  const layout = deckLayout(400);

  it('keeps the platter on the plinth', () => {
    const r = PLATTER * layout.unit;
    expect(layout.cx - r).toBeGreaterThan(0);
    expect(layout.cy - r).toBeGreaterThan(0);
    expect(layout.cx + r).toBeLessThan(layout.size);
    expect(layout.cy + r).toBeLessThan(layout.size);
  });

  it('leaves room on the right for the tonearm', () => {
    const right = layout.size - (layout.cx + PLATTER * layout.unit);
    expect(right).toBeGreaterThan(layout.size * 0.1);
  });

  it('cuts the grooves between the label and the edge', () => {
    expect(LABEL).toBeLessThan(GROOVE_IN);
    expect(GROOVE_IN).toBeLessThan(GROOVE_OUT);
    expect(GROOVE_OUT).toBeLessThan(1);
  });

  it('converts between points and record units both ways', () => {
    const p = toPoints(layout, 0.5, -0.25);
    expect(p.x).toBeCloseTo(layout.cx + 0.5 * layout.unit);
    const u = toUnits(layout, p.x, p.y);
    expect(u.x).toBeCloseTo(0.5);
    expect(u.y).toBeCloseTo(-0.25);
  });

  it('scales with the plinth', () => {
    expect(deckLayout(800).unit).toBeCloseTo(2 * layout.unit);
  });
});
