import type { RecordId } from '@/config';

export type Motif = 'rain' | 'steps' | 'window';

/** A cover drawn in code: a gradient, a motif, ink for the type. */
export type Cover = {
  /** The gradient from the top left… */
  from: string;
  /** …to the bottom right. */
  to: string;
  /** The motif's and the title's colour. */
  ink: string;
  motif: Motif;
};

export type Record = {
  id: RecordId;
  title: string;
  /** The track, as Metro bundles it. */
  file: number;
  cover: Cover;
  /** Draws this record's grooves. */
  seed: number;
};

/** Three of the channel's own rainy lo-fi tracks, one per record. */
export const RECORDS: Record[] = [
  {
    id: 'night-rain',
    title: 'Night Rain',
    file: require('../../assets/records/night-rain.mp3'),
    cover: { from: '#1E2A5A', to: '#070B1F', ink: '#BFD3FF', motif: 'rain' },
    seed: 7,
  },
  {
    id: 'slow-steps',
    title: 'Slow Steps',
    file: require('../../assets/records/slow-steps.mp3'),
    cover: { from: '#C8643B', to: '#5A2416', ink: '#FFE2C2', motif: 'steps' },
    seed: 19,
  },
  {
    id: 'warm-window',
    title: 'Warm Window',
    file: require('../../assets/records/warm-window.mp3'),
    cover: { from: '#F2B45A', to: '#A8434E', ink: '#3A1420', motif: 'window' },
    seed: 31,
  },
];

export function recordById(id: RecordId) {
  return RECORDS.find((record) => record.id === id) ?? RECORDS[0];
}
