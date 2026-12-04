import { type SkCanvas, PaintStyle, Skia } from '@shopify/react-native-skia';

import { Colors } from '@/constants/theme';

/** The black edge of a record showing above its sleeve. */
export function drawSleeveDisc(canvas: SkCanvas, size: number, top: number) {
  const cx = size / 2;
  const r = size * 0.46;
  const cy = r + top * 0.15;
  const vinyl = Skia.Paint();
  vinyl.setAntiAlias(true);
  vinyl.setColor(Skia.Color(Colors.vinyl));
  canvas.drawCircle(cx, cy, r, vinyl);
  const groove = Skia.Paint();
  groove.setAntiAlias(true);
  groove.setStyle(PaintStyle.Stroke);
  groove.setStrokeWidth(1);
  groove.setColor(Skia.Color('rgba(255,255,255,0.08)'));
  // Its rim catches the light, so it reads against the navy.
  groove.setColor(Skia.Color('rgba(255,255,255,0.22)'));
  canvas.drawCircle(cx, cy, r, groove);
  groove.setColor(Skia.Color('rgba(255,255,255,0.08)'));
  for (let k = 0.95; k > 0.5; k -= 0.08) {
    canvas.drawCircle(cx, cy, r * k, groove);
  }
}
