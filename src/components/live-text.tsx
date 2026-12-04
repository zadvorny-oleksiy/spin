import { StyleSheet, TextInput, type TextStyle } from 'react-native';
import Animated, {
  type SharedValue,
  useAnimatedProps,
} from 'react-native-reanimated';

Animated.addWhitelistedNativeProps({ text: true });
const AnimatedInput = Animated.createAnimatedComponent(TextInput);

type Props = {
  text: SharedValue<string>;
  /** Shown until the first frame writes over it. */
  initial: string;
  style: TextStyle;
};

/** Text that changes on the UI thread, every frame if need be. */
export function LiveText({ text, initial, style }: Props) {
  const props = useAnimatedProps(() => ({ text: text.value }) as object);
  return (
    <AnimatedInput
      editable={false}
      pointerEvents="none"
      defaultValue={initial}
      animatedProps={props}
      style={[styles.reset, style]}
    />
  );
}

const styles = StyleSheet.create({ reset: { padding: 0, margin: 0 } });
