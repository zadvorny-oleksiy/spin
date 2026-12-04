/** Seconds → "m:ss". */
export function clock(seconds: number) {
  'worklet';
  const whole = Math.max(0, Math.floor(seconds));
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

/** A playback rate for the overlay: "×1.00", "×−0.42". */
export function rateLabel(rate: number) {
  'worklet';
  const r = Math.abs(rate) < 0.005 ? 0 : rate;
  return `×${r < 0 ? '−' : ''}${Math.abs(r).toFixed(2)}`;
}
