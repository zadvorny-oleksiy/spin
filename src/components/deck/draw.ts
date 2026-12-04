import {
  type SkCanvas,
  type SkFont,
  FillType,
  PaintStyle,
  Skia,
  TileMode,
  vec,
} from '@shopify/react-native-skia';

import { Colors } from '@/constants/theme';
import {
  GROOVE_IN,
  GROOVE_OUT,
  LABEL,
  type Layout,
  PLATTER,
  SPINDLE,
} from '@/player/geometry';
import { grooves } from '@/player/grooves';
import { seeded } from '@/player/random';
import { RPM_33, RPM_45, strobeDots } from '@/player/strobe';

/*
 * Static pictures: drawn once with createPicture, then turned as a
 * whole. Everything is in points on the plinth.
 */

function fill(color: string) {
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setColor(Skia.Color(color));
  return paint;
}

function stroke(color: string, width: number) {
  const paint = fill(color);
  paint.setStyle(PaintStyle.Stroke);
  paint.setStrokeWidth(width);
  return paint;
}

/** The plinth: walnut lit from the top left, with a faint grain. */
export function drawPlinth(canvas: SkCanvas, { size }: Layout) {
  const corner = size * 0.04;
  const rect = Skia.RRectXY(Skia.XYWHRect(0, 0, size, size), corner, corner);
  const wood = fill(Colors.woodLight);
  wood.setShader(
    Skia.Shader.MakeLinearGradient(
      vec(0, 0),
      vec(size, size),
      [Skia.Color(Colors.woodLight), Skia.Color(Colors.woodDark)],
      null,
      TileMode.Clamp,
    ),
  );
  canvas.drawRRect(rect, wood);

  // The grain: long, slightly wavy lines, lighter and darker.
  canvas.save();
  canvas.clipRRect(rect, 0, true);
  const random = seeded(11);
  const line = stroke('#000000', 1);
  for (let i = 0; i < 46; i++) {
    const y = (i + random()) * (size / 46);
    const wave = 2 + random() * 5;
    const grain = Skia.PathBuilder.Make().moveTo(0, y);
    for (let x = 0; x <= size; x += size / 8) {
      grain.lineTo(x, y + Math.sin(x / (size * 0.17) + i) * wave);
    }
    const path = grain.build();
    const light = random() > 0.5;
    line.setColor(
      Skia.Color(light ? 'rgba(255,220,180,0.05)' : 'rgba(0,0,0,0.12)'),
    );
    line.setStrokeWidth(0.6 + random() * 1.6);
    canvas.drawPath(path, line);
  }
  canvas.restore();

  // A thin bevel catches the light along the top edge.
  canvas.drawRRect(rect, stroke('rgba(255,230,200,0.12)', 1.5));
}

/**
 * The platter's rim with two rows of strobe dots: the inner row
 * stands still at 33⅓, the outer at 45 (on a 60 Hz screen).
 */
export function drawPlatter(canvas: SkCanvas, layout: Layout) {
  const { cx, cy, unit } = layout;
  const metal = fill(Colors.platter);
  metal.setShader(
    Skia.Shader.MakeLinearGradient(
      vec(cx - unit, cy - unit),
      vec(cx + unit, cy + unit),
      [Skia.Color('#3A404B'), Skia.Color('#14171C')],
      null,
      TileMode.Clamp,
    ),
  );
  canvas.drawCircle(cx, cy, PLATTER * unit, metal);
  canvas.drawCircle(
    cx,
    cy,
    PLATTER * unit,
    stroke('rgba(255,255,255,0.18)', 1),
  );

  const dot = fill(Colors.strobe);
  const rows = [
    { count: strobeDots(RPM_33), r: 1.025 },
    { count: strobeDots(RPM_45), r: 1.06 },
  ];
  const size = Math.max(1, unit * 0.011);
  for (const { count, r } of rows) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const x = cx + Math.cos(a) * r * unit;
      const y = cy + Math.sin(a) * r * unit;
      canvas.drawCircle(x, y, size, dot);
    }
  }
}

/** The vinyl: grooves cut from the lead-in to the run-out. */
export function drawVinyl(canvas: SkCanvas, layout: Layout, seed: number) {
  const { cx, cy, unit } = layout;
  canvas.drawCircle(cx, cy, unit, fill(Colors.vinyl));
  // The smooth lead-in and run-out are a touch shinier.
  canvas.drawCircle(cx, cy, unit * 0.995, stroke('#26262E', unit * 0.01));
  const ring = stroke(Colors.groove, Math.max(0.5, unit * 0.004));
  for (const { r, shade } of grooves(seed)) {
    ring.setAlphaf(0.35 + 0.65 * shade);
    canvas.drawCircle(cx, cy, r * unit, ring);
  }
  // Gaps a little brighter at both ends of the music.
  const edge = stroke('#2A2A33', Math.max(0.6, unit * 0.006));
  canvas.drawCircle(cx, cy, GROOVE_OUT * unit, edge);
  canvas.drawCircle(cx, cy, GROOVE_IN * unit, edge);
}

/** A plain paper label with a title along its top, and the spindle. */
export function drawLabel(
  canvas: SkCanvas,
  layout: Layout,
  font: SkFont,
  title: string,
  color: string,
) {
  const { cx, cy, unit } = layout;
  canvas.drawCircle(cx, cy, LABEL * unit, fill(color));
  canvas.drawCircle(
    cx,
    cy,
    LABEL * unit * 0.92,
    stroke('rgba(0,0,0,0.25)', 1),
  );
  const text = fill(Colors.night);
  const width = font.measureText(title).width;
  canvas.drawText(title, cx - width / 2, cy - LABEL * unit * 0.4, text, font);
  drawSpindle(canvas, layout);
}

export function drawSpindle(canvas: SkCanvas, { cx, cy, unit }: Layout) {
  canvas.drawCircle(cx, cy, SPINDLE * unit * 1.6, fill('#0A0A0A'));
  canvas.drawCircle(cx, cy, SPINDLE * unit, fill('#B9BEC6'));
}

/**
 * The glare: two soft wedges of light, opposite each other, where the
 * grooves face the lamp. It stays put while the record turns under it
 * — the light is in the room, not on the record.
 */
export function drawGlare(canvas: SkCanvas, layout: Layout) {
  const { cx, cy, unit } = layout;
  const clear = Skia.Color('rgba(255,255,255,0)');
  const shine = Skia.Color('rgba(255,255,255,0.11)');
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  // A sweep gradient goes round the centre: light at 45° (bottom
  // right) and 225° (top left), dark in between.
  paint.setShader(
    Skia.Shader.MakeSweepGradient(
      cx,
      cy,
      [clear, shine, clear, clear, shine, clear, clear],
      [0, 0.125, 0.22, 0.5, 0.625, 0.72, 1],
      TileMode.Clamp,
    ),
  );
  const ring = Skia.PathBuilder.Make()
    .addCircle(cx, cy, unit)
    .addCircle(cx, cy, LABEL * unit)
    .setFillType(FillType.EvenOdd) // the label stays unlit
    .build();
  canvas.drawPath(ring, paint);
}
