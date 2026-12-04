import {
  BlurStyle,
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
import { LENGTH, PIVOT, REST } from '@/tonearm/geometry';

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
  canvas.drawCircle(cx, cy, LABEL * unit * 0.92, stroke('rgba(0,0,0,0.25)', 1));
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

/** Where the tonearm's pivot is, in points. */
export function pivotOf(layout: Layout) {
  return {
    x: layout.cx + PIVOT.x * layout.unit,
    y: layout.cy + PIVOT.y * layout.unit,
  };
}

/** The headshell turns this far towards the spindle (radians). */
const HEADSHELL_OFFSET = (22 * Math.PI) / 180;

/**
 * The tonearm, drawn pointing right (angle 0) from its pivot; the
 * canvas turns it. `shadow` draws the same shapes in soft black.
 */
export function drawArm(canvas: SkCanvas, layout: Layout, shadow = false) {
  const { unit: u } = layout;
  const p = pivotOf(layout);
  const tone = (color: string) => {
    const paint = fill(shadow ? 'rgba(0,0,0,0.5)' : color);
    if (shadow) {
      paint.setMaskFilter(
        Skia.MaskFilter.MakeBlur(BlurStyle.Normal, u * 0.025, true),
      );
    }
    return paint;
  };
  const metal = (color: string, y0: number, y1: number) => {
    const paint = tone(color);
    if (!shadow) {
      paint.setShader(
        Skia.Shader.MakeLinearGradient(
          vec(0, y0),
          vec(0, y1),
          [Skia.Color('#F2F4F7'), Skia.Color(color), Skia.Color('#5A5F68')],
          [0, 0.45, 1],
          TileMode.Clamp,
        ),
      );
    }
    return paint;
  };

  // The counterweight behind the pivot.
  const cw = u * 0.08;
  canvas.drawRRect(
    Skia.RRectXY(
      Skia.XYWHRect(p.x - u * 0.32, p.y - cw, u * 0.2, cw * 2),
      u * 0.02,
      u * 0.02,
    ),
    metal('#9AA0A8', p.y - cw, p.y + cw),
  );

  // The tube, from behind the pivot to the headshell.
  const tube = u * 0.02;
  const end = LENGTH * u - u * 0.12;
  canvas.drawRRect(
    Skia.RRectXY(
      Skia.XYWHRect(p.x - u * 0.14, p.y - tube, end + u * 0.14, tube * 2),
      tube,
      tube,
    ),
    metal('#B9BEC6', p.y - tube, p.y + tube),
  );

  // The headshell, turned towards the spindle, the needle at its tip.
  canvas.save();
  canvas.translate(p.x + LENGTH * u, p.y);
  canvas.rotate((HEADSHELL_OFFSET * 180) / Math.PI, 0, 0);
  const w = u * 0.05;
  canvas.drawRRect(
    Skia.RRectXY(
      Skia.XYWHRect(-u * 0.2, -w, u * 0.24, w * 2),
      w * 0.4,
      w * 0.4,
    ),
    tone('#2B2F36'),
  );
  // The cartridge, brass, and the finger lift sticking out.
  canvas.drawRRect(
    Skia.RRectXY(
      Skia.XYWHRect(-u * 0.1, -w * 0.7, u * 0.11, w * 1.4),
      w * 0.2,
      w * 0.2,
    ),
    tone(Colors.accent),
  );
  canvas.drawRRect(
    Skia.RRectXY(Skia.XYWHRect(-u * 0.17, -w * 2.1, u * 0.025, w * 1.3), 2, 2),
    tone('#B9BEC6'),
  );
  canvas.restore();

  // The pivot's bearing on top.
  if (!shadow) {
    canvas.drawCircle(
      p.x,
      p.y,
      u * 0.06,
      metal('#8C929B', p.y - u * 0.06, p.y + u * 0.06),
    );
    canvas.drawCircle(p.x, p.y, u * 0.022, fill(Colors.accent));
  }
}

/** The arm's base and its rest: they don't move. */
export function drawArmBase(canvas: SkCanvas, layout: Layout) {
  const { unit: u } = layout;
  const p = pivotOf(layout);
  const base = fill('#1A1D22');
  base.setShader(
    Skia.Shader.MakeRadialGradient(
      vec(p.x - u * 0.05, p.y - u * 0.05),
      u * 0.2,
      [Skia.Color('#3A3F48'), Skia.Color('#14161A')],
      null,
      TileMode.Clamp,
    ),
  );
  canvas.drawCircle(p.x, p.y, u * 0.16, base);
  canvas.drawCircle(p.x, p.y, u * 0.16, stroke('rgba(255,255,255,0.12)', 1));

  // The rest: a little post under the tube when the arm is home.
  const restAt = 0.72 * LENGTH * u;
  const rx = p.x + Math.cos(REST) * restAt;
  const ry = p.y + Math.sin(REST) * restAt;
  canvas.drawCircle(rx, ry, u * 0.045, fill('#14161A'));
  canvas.drawCircle(rx, ry, u * 0.03, fill('#3A3F48'));
}
