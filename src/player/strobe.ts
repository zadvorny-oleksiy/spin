/**
 * Strobe dots. Under a lamp that flickers `hz` times a second, a ring
 * of dots looks still when the platter turns exactly one dot's
 * spacing between flashes. A screen is such a lamp: it shows a new
 * picture `hz` times a second. So at `rpm` the ring needs
 *
 *   dots = hz · 60 / rpm
 *
 * 60 Hz at 33⅓ RPM → 108 dots, at 45 RPM → 80 dots.
 */
export function strobeDots(rpm: number, hz = 60) {
  return Math.round((hz * 60) / rpm);
}

/** How far (degrees) the platter turns between two frames. */
export function degreesPerFrame(rpm: number, hz = 60) {
  return (rpm * 360) / 60 / hz;
}

/** Revolutions per minute → radians per second. */
export function radiansPerSecond(rpm: number) {
  return (rpm / 60) * Math.PI * 2;
}

/** The two speeds a record player has. */
export const RPM_33 = 100 / 3;
export const RPM_45 = 45;
