/** Demo settings: they apply only with EXPO_PUBLIC_DEMO=1. */
export const isDemo = process.env.EXPO_PUBLIC_DEMO === '1';

export const RECORD_IDS = [
  'night-rain',
  'slow-steps',
  'warm-window',
] as const;
export type RecordId = (typeof RECORD_IDS)[number];

const record = process.env.EXPO_PUBLIC_DEMO_RECORD;

/** The record on the platter at launch (otherwise the last one). */
export const DEMO_RECORD: RecordId | undefined =
  isDemo && RECORD_IDS.includes(record as RecordId)
    ? (record as RecordId)
    : undefined;

/** The current playbackRate on top of everything. */
export const SHOW_RATE =
  isDemo && process.env.EXPO_PUBLIC_SHOW_RATE === '1';
