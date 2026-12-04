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
  drawGlare,
  drawLabel,
  drawPlatter,
  drawPlinth,
  drawVinyl,
} from './draw';

type Props = {
  /** The plinth's side in points. */
  size: number;
  /** How far the platter has turned (radians). */
  platterAngle: SharedValue<number>;
  /** How far the record has turned (radians). */
  recordAngle: SharedValue<number>;
};

const LABEL_FONT = require(
  '@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.ttf',
);

/** The record player, drawn in Skia: four pictures, two of them turn. */
export function Turntable({ size, platterAngle, recordAngle }: Props) {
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
    </Canvas>
  );
}
