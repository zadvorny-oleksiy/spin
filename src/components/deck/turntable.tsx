import {
  Canvas,
  createPicture,
  Group,
  Picture,
  useFont,
} from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { type SharedValue, useDerivedValue } from 'react-native-reanimated';

import { Colors } from '@/constants/theme';
import { deckLayout } from '@/player/geometry';

import {
  drawArm,
  drawArmBase,
  drawGlare,
  drawLabel,
  drawPlatter,
  drawPlinth,
  drawVinyl,
  pivotOf,
} from './draw';

type Props = {
  /** The plinth's side in points. */
  size: number;
  /** How far the platter has turned (radians). */
  platterAngle: SharedValue<number>;
  /** How far the record has turned (radians). */
  recordAngle: SharedValue<number>;
  /** The tonearm's angle about its pivot (radians). */
  armAngle: SharedValue<number>;
  /** How high the arm is: 0 down, 1 raised. */
  lift: SharedValue<number>;
};

const LABEL_FONT = require(
  '@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.ttf',
);

/** The record player, drawn in Skia: four pictures, two of them turn. */
export function Turntable({
  size,
  platterAngle,
  recordAngle,
  armAngle,
  lift,
}: Props) {
  const layout = useMemo(() => deckLayout(size), [size]);
  const font = useFont(LABEL_FONT, layout.unit * 0.075);

  const plinth = useMemo(
    () => createPicture((canvas) => drawPlinth(canvas, layout)),
    [layout],
  );
  const platter = useMemo(
    () => createPicture((canvas) => drawPlatter(canvas, layout)),
    [layout],
  );
  const record = useMemo(
    () =>
      font &&
      createPicture((canvas) => {
        drawVinyl(canvas, layout, 7);
        drawLabel(canvas, layout, font, 'SPIN · 33 RPM', Colors.accent);
      }),
    [layout, font],
  );
  const glare = useMemo(
    () => createPicture((canvas) => drawGlare(canvas, layout)),
    [layout],
  );
  const base = useMemo(
    () => createPicture((canvas) => drawArmBase(canvas, layout)),
    [layout],
  );
  const arm = useMemo(
    () => createPicture((canvas) => drawArm(canvas, layout)),
    [layout],
  );
  const armShadow = useMemo(
    () => createPicture((canvas) => drawArm(canvas, layout, true)),
    [layout],
  );

  // A raised arm is nearer the eye: a touch bigger, its shadow further.
  const pivot = pivotOf(layout);
  const unit = layout.unit;
  const armTurn = useDerivedValue(() => [
    { rotate: armAngle.value },
    { scale: 1 + 0.025 * Math.max(0, lift.value) },
  ]);
  const shadowTurn = useDerivedValue(() => {
    const up = Math.max(0, lift.value);
    return [
      { translateX: unit * (0.015 + 0.05 * up) },
      { translateY: unit * (0.025 + 0.07 * up) },
      { rotate: armAngle.value },
    ];
  });

  const origin = { x: layout.cx, y: layout.cy };
  const platterTurn = useDerivedValue(() => [
    { rotate: platterAngle.value },
  ]);
  const recordTurn = useDerivedValue(() => [{ rotate: recordAngle.value }]);

  return (
    <Canvas style={{ width: size, height: size }}>
      <Picture picture={plinth} />
      <Group transform={platterTurn} origin={origin}>
        <Picture picture={platter} />
      </Group>
      {record && (
        <Group transform={recordTurn} origin={origin}>
          <Picture picture={record} />
        </Group>
      )}
      <Picture picture={glare} />
      <Picture picture={base} />
      <Group transform={shadowTurn} origin={pivot}>
        <Picture picture={armShadow} />
      </Group>
      <Group transform={armTurn} origin={pivot}>
        <Picture picture={arm} />
      </Group>
    </Canvas>
  );
}
