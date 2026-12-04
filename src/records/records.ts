import type { RecordId } from '@/config';

export type Record = {
  id: RecordId;
  title: string;
  /** The track, as Metro bundles it. */
  file: number;
};

/** Three of the channel's own rainy lo-fi tracks, one per record. */
export const RECORDS: Record[] = [
  {
    id: 'night-rain',
    title: 'Night Rain',
    file: require('@/assets/records/night-rain.mp3'),
  },
  {
    id: 'slow-steps',
    title: 'Slow Steps',
    file: require('@/assets/records/slow-steps.mp3'),
  },
  {
    id: 'warm-window',
    title: 'Warm Window',
    file: require('@/assets/records/warm-window.mp3'),
  },
];

export function recordById(id: RecordId) {
  return RECORDS.find((record) => record.id === id) ?? RECORDS[0];
}
