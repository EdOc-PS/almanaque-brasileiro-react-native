import { ReactNode } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { useScrollReveal } from '@/hooks/useScrollReveal';

interface RevealProps {
  scrollY: SharedValue<number>;
  delay?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export function Reveal({ scrollY, delay = 0, style, children }: RevealProps) {
  const { ref, visible, onLayout } = useScrollReveal(scrollY);
  const progress = useSharedValue(0);

  useAnimatedReaction(
    () => visible.value,
    (next) => {
      progress.value =
        next === 1
          ? withDelay(delay, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }))
          : withTiming(0, { duration: 250 });
    },
  );

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 24 }],
  }));

  return (
    <Animated.View ref={ref} onLayout={onLayout} style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
}
