import { View, useWindowDimensions } from 'react-native';
import {
  SharedValue,
  measure,
  useAnimatedReaction,
  useAnimatedRef,
  useSharedValue,
} from 'react-native-reanimated';

export function useScrollReveal(scrollY: SharedValue<number>, threshold = 0.85) {
  const { height } = useWindowDimensions();
  const ref = useAnimatedRef<View>();
  const visible = useSharedValue(0);
  const laidOut = useSharedValue(0);

  useAnimatedReaction(
    () => scrollY.value + laidOut.value,
    () => {
      const box = measure(ref);
      if (!box || box.width === 0) return;
      const next = box.pageY < height * threshold ? 1 : 0;
      if (next !== visible.value) visible.value = next;
    },
  );

  const onLayout = () => {
    laidOut.value = laidOut.value + 1;
  };

  return { ref, visible, onLayout };
}
