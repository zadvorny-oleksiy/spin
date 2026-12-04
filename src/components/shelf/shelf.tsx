import {
  Canvas,
  createPicture,
  Group,
  Paint,
  Picture,
  useFont,
} from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import type { RecordId } from '@/config';
import { RECORDS, type Record } from '@/records/records';

import { drawCover } from './cover';
import { drawSleeveDisc } from './sleeve-disc';

const TITLE_FONT = require('@expo-google-fonts/fraunces/700Bold/Fraunces_700Bold.ttf');

/** How far a record peeks out of the top of its sleeve. */
const PEEK = 0.14;

type Props = {
  /** The record on the platter: its sleeve is empty. */
  current: RecordId;
  /** A sleeve's side in points. */
  size: number;
  onChoose: (id: RecordId) => void;
};

/** The shelf: a row of sleeves, each with its record peeking out. */
export function Shelf({ current, size, onChoose }: Props) {
  return (
    <View style={styles.row}>
      {RECORDS.map((record) => (
        <Sleeve
          key={record.id}
          record={record}
          size={size}
          empty={record.id === current}
          onPress={() => onChoose(record.id)}
        />
      ))}
    </View>
  );
}

type SleeveProps = {
  record: Record;
  size: number;
  empty: boolean;
  onPress: () => void;
};

function Sleeve({ record, size, empty, onPress }: SleeveProps) {
  const font = useFont(TITLE_FONT, size * 0.105);
  const top = size * PEEK;
  const height = size + top;
  // 0: the record is in its sleeve … 1: it's out on the platter.
  const out = useSharedValue(empty ? 1 : 0);
  useEffect(() => {
    out.set(withTiming(empty ? 1 : 0, { duration: 420 }));
  }, [empty, out]);

  const disc = useMemo(
    () => createPicture((canvas) => drawSleeveDisc(canvas, size, top)),
    [size, top],
  );
  const cover = useMemo(
    () =>
      font &&
      createPicture((canvas) => drawCover(canvas, record, 0, top, size, font)),
    [font, record, size, top],
  );
  // Out of the sleeve, the record rises and fades away to the platter.
  const rise = useDerivedValue(() => [{ translateY: -top * 1.6 * out.value }]);
  const seen = useDerivedValue(() => 1 - out.value);

  return (
    <Pressable
      testID={`sleeve-${record.id}`}
      accessibilityRole="button"
      accessibilityLabel={record.title}
      accessibilityState={{ selected: empty }}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Canvas style={{ width: size, height }}>
        <Group transform={rise} layer={<Paint opacity={seen} />}>
          <Picture picture={disc} />
        </Group>
        {cover && <Picture picture={cover} />}
      </Canvas>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  pressed: { opacity: 0.8 },
});
