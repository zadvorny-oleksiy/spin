import {
  ClipOp,
  type SkCanvas,
  type SkFont,
  PaintStyle,
  Skia,
  StrokeCap,
  TileMode,
  vec,
} from '@shopify/react-native-skia';

import { rain, RAIN_SLANT, steps, windowPanes } from '@/records/motifs';
import type { Record } from '@/records/records';

/** A paint of one colour, `alpha` 0 … 1. */
function ink(color: string, alpha = 1) {
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setColor(Skia.Color(color));
  paint.setAlphaf(alpha);
  return paint;
}

function gradient(record: Record, x: number, y: number, size: number) {
  return Skia.Shader.MakeLinearGradient(
    vec(x, y),
    vec(x + size, y + size),
    [Skia.Color(record.cover.from), Skia.Color(record.cover.to)],
    null,
    TileMode.Clamp,
  );
}

/**
 * A record's sleeve, `size` points square at (x, y): its gradient,
 * its motif and its title. Everything is drawn from numbers.
 */
export function drawCover(
  canvas: SkCanvas,
  record: Record,
  x: number,
  y: number,
  size: number,
  font: SkFont,
) {
  const { cover } = record;
  const square = Skia.RRectXY(Skia.XYWHRect(x, y, size, size), 4, 4);
  const paper = Skia.Paint();
  paper.setAntiAlias(true);
  paper.setShader(gradient(record, x, y, size));
  canvas.drawRRect(square, paper);

  canvas.save();
  canvas.clipRRect(square, ClipOp.Intersect, true);
  const at = (u: number) => u * size;
  if (cover.motif === 'rain') {
    // A low moon behind slanted rain.
    canvas.drawCircle(
      x + at(0.72),
      y + at(0.3),
      at(0.13),
      ink(cover.ink, 0.22),
    );
    const line = ink(cover.ink, 0.55);
    line.setStyle(PaintStyle.Stroke);
    line.setStrokeWidth(Math.max(1, at(0.008)));
    line.setStrokeCap(StrokeCap.Round);
    for (const s of rain(record.seed)) {
      canvas.drawLine(
        x + at(s.x),
        y + at(s.y),
        x + at(s.x - s.length * RAIN_SLANT),
        y + at(s.y + s.length),
        line,
      );
    }
  } else if (cover.motif === 'steps') {
    steps().forEach((tread, i) => {
      const alpha = 0.18 + i * 0.1;
      canvas.drawRect(
        Skia.XYWHRect(
          x + at(tread.x),
          y + at(tread.y),
          at(tread.w) - 1,
          at(tread.h),
        ),
        ink(cover.ink, alpha),
      );
    });
  } else {
    // Light spilling from a window at night.
    const glow = Skia.Paint();
    glow.setAntiAlias(true);
    glow.setShader(
      Skia.Shader.MakeRadialGradient(
        vec(x + at(0.5), y + at(0.34)),
        at(0.42),
        [
          Skia.Color('rgba(255,240,200,0.55)'),
          Skia.Color('rgba(255,240,200,0)'),
        ],
        null,
        TileMode.Clamp,
      ),
    );
    canvas.drawRect(Skia.XYWHRect(x, y, size, size), glow);
    for (const pane of windowPanes()) {
      canvas.drawRect(
        Skia.XYWHRect(x + at(pane.x), y + at(pane.y), at(pane.w), at(pane.h)),
        ink('#FFF1CF', 0.8),
      );
    }
  }
  canvas.restore();

  // The title, bottom left, in the cover's ink.
  canvas.drawText(
    record.title,
    x + at(0.08),
    y + at(0.88),
    ink(cover.ink),
    font,
  );
  // A sleeve has an edge that catches the light.
  const edge = ink('#FFFFFF', 0.14);
  edge.setStyle(PaintStyle.Stroke);
  edge.setStrokeWidth(1);
  canvas.drawRRect(square, edge);
}

/** The record's paper label: the cover's colours and its title. */
export function drawRecordLabel(
  canvas: SkCanvas,
  record: Record,
  cx: number,
  cy: number,
  radius: number,
  font: SkFont,
  small: SkFont,
) {
  const paper = Skia.Paint();
  paper.setAntiAlias(true);
  paper.setShader(gradient(record, cx - radius, cy - radius, radius * 2));
  canvas.drawCircle(cx, cy, radius, paper);
  const ring = ink(record.cover.ink, 0.35);
  ring.setStyle(PaintStyle.Stroke);
  ring.setStrokeWidth(1);
  canvas.drawCircle(cx, cy, radius * 0.9, ring);

  const title = record.title;
  const width = font.measureText(title).width;
  canvas.drawText(
    title,
    cx - width / 2,
    cy - radius * 0.38,
    ink(record.cover.ink),
    font,
  );
  const side = 'SIDE A · 33 RPM';
  const sideWidth = small.measureText(side).width;
  canvas.drawText(
    side,
    cx - sideWidth / 2,
    cy + radius * 0.55,
    ink(record.cover.ink, 0.8),
    small,
  );
}
