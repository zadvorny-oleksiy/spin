import { RECORD_IDS, type RecordId } from '@/config';

/** What the player remembers between launches. */
export type Settings = {
  /** The record left on the platter. */
  record: RecordId;
  /** The volume knob, 0 … 1. */
  volume: number;
};

export const DEFAULTS: Settings = { record: 'night-rain', volume: 0.8 };

/** Stored JSON → settings; anything missing or damaged → the default. */
export function parseSettings(json: string | null): Settings {
  let raw: Partial<Record<keyof Settings, unknown>> = {};
  try {
    const value = json ? JSON.parse(json) : null;
    if (value && typeof value === 'object') raw = value;
  } catch {
    // A damaged entry: start afresh.
  }
  const record = RECORD_IDS.includes(raw.record as RecordId)
    ? (raw.record as RecordId)
    : DEFAULTS.record;
  const volume =
    typeof raw.volume === 'number' && Number.isFinite(raw.volume)
      ? Math.min(1, Math.max(0, raw.volume))
      : DEFAULTS.volume;
  return { record, volume };
}
