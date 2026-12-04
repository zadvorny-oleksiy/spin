import { RECORD_IDS } from '@/config';

import { rain, RAIN_SLANT, steps, windowPanes } from '../motifs';
import { recordById, RECORDS } from '../records';

describe('the records', () => {
  it('are the three in config, in order', () => {
    expect(RECORDS.map((r) => r.id)).toEqual([...RECORD_IDS]);
  });

  it('each look different: covers, motifs, grooves', () => {
    const covers = new Set(RECORDS.map((r) => r.cover.from));
    const motifs = new Set(RECORDS.map((r) => r.cover.motif));
    const seeds = new Set(RECORDS.map((r) => r.seed));
    expect(covers.size).toBe(3);
    expect(motifs.size).toBe(3);
    expect(seeds.size).toBe(3);
  });

  it('finds a record by id, the first for anything else', () => {
    expect(recordById('slow-steps').title).toBe('Slow Steps');
    expect(recordById('nope' as never).id).toBe('night-rain');
  });
});

const inside = ({
  x,
  y,
  w,
  h,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
}) => x >= 0 && y >= 0 && x + w <= 1 && y + h <= 1;

describe('the motifs', () => {
  it('keeps the rain above the title and on the cover', () => {
    for (const { x, y, length } of rain(3)) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
      expect(y + length).toBeLessThan(0.8);
    }
    expect(rain(3)).toEqual(rain(3));
    expect(RAIN_SLANT).toBeGreaterThan(0);
  });

  it('climbs the steps to the right, one tread higher each', () => {
    const treads = steps(5);
    expect(treads).toHaveLength(5);
    for (let i = 1; i < treads.length; i++) {
      expect(treads[i].x).toBeCloseTo(treads[i - 1].x + treads[i - 1].w);
      expect(treads[i].y).toBeLessThan(treads[i - 1].y);
    }
    for (const tread of treads) {
      expect(inside(tread)).toBe(true);
      expect(tread.y + tread.h).toBeCloseTo(0.62);
    }
  });

  it('opens a window of four equal panes', () => {
    const panes = windowPanes();
    expect(panes).toHaveLength(4);
    for (const pane of panes) {
      expect(inside(pane)).toBe(true);
      expect(pane.w).toBe(pane.h);
    }
    expect(new Set(panes.map((p) => `${p.x},${p.y}`)).size).toBe(4);
  });
});
