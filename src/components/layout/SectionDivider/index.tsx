import { useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import Star from '@assets/images/decorations/star.svg';
import { useScrollReveal } from '@/hooks/useScrollReveal';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface SectionDividerProps {
  color: string;
  scrollY: SharedValue<number>;
  starColor?: string;
  starSize?: number;
  height?: number;
  amplitude?: number;
  wavelength?: number;
  strokeWidth?: number;
  duration?: number;
}

function wave(from: number, to: number, mid: number, amplitude: number, wavelength: number) {
  const length = to - from;
  const waves = Math.max(1, Math.round(Math.abs(length) / wavelength));
  const half = length / (waves * 2);
  let d = `M${from} ${mid}`;
  let total = 0;

  for (let i = 0; i < waves * 2; i++) {
    const x = from + half * i;
    const peak = mid + (i % 2 === 0 ? -amplitude : amplitude) * 2;
    d += ` Q${x + half / 2} ${peak} ${x + half} ${mid}`;

    let px = x;
    let py = mid;
    for (let s = 1; s <= 8; s++) {
      const t = s / 8;
      const u = 1 - t;
      const qx = u * u * x + 2 * u * t * (x + half / 2) + t * t * (x + half);
      const qy = u * u * mid + 2 * u * t * peak + t * t * mid;
      total += Math.hypot(qx - px, qy - py);
      px = qx;
      py = qy;
    }
  }

  return { d, length: total };
}

export function SectionDivider({
  color,
  scrollY,
  starColor = color,
  starSize = 32,
  height = 120,
  amplitude = 2,
  wavelength = 24,
  strokeWidth = 3,
  duration = 900,
}: SectionDividerProps) {
  const [width, setWidth] = useState(0);
  const { ref, visible, onLayout: onRevealLayout } = useScrollReveal(scrollY);
  const progress = useSharedValue(0);
  const star = useSharedValue(0);

  const mid = height / 2;
  const center = width / 2;
  const gap = starSize / 2 + 8;
  const left = wave(strokeWidth, center - gap, mid, amplitude, wavelength);
  const right = wave(width - strokeWidth, center + gap, mid, amplitude, wavelength);
  const length = left.length;

  useAnimatedReaction(
    () => visible.value,
    (next) => {
      if (next === 1) {
        progress.value = withTiming(1, { duration, easing: Easing.out(Easing.cubic) });
        star.value = withDelay(duration * 0.8, withTiming(1, { duration: 350, easing: Easing.out(Easing.back(2)) }));
      } else {
        star.value = withTiming(0, { duration: 150 });
        progress.value = withDelay(100, withTiming(0, { duration: duration * 0.5 }));
      }
    },
  );

  const waveProps = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - progress.value),
  }));

  const starStyle = useAnimatedStyle(() => ({
    opacity: star.value,
    transform: [{ scale: 0.4 + star.value * 0.6 }, { rotate: `${(1 - star.value) * -90}deg` }],
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.width;
    if (next !== width) setWidth(next);
    onRevealLayout();
  };

  return (
    <View
      ref={ref}
      pointerEvents="none"
      style={{ height, justifyContent: 'center', alignItems: 'center' }}
      onLayout={onLayout}
    >
      {width > 0 ? (
        <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[left.d, right.d].map((d) => (
            <AnimatedPath
              key={d}
              d={d}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={[length, length]}
              animatedProps={waveProps}
            />
          ))}
        </Svg>
      ) : null}
      <Animated.View style={starStyle}>
        <Star width={starSize} height={starSize} color={starColor} />
      </Animated.View>
    </View>
  );
}
