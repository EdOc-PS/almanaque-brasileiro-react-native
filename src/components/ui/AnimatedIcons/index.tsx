import { ReactNode, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { ICON_PATHS } from './paths';

export type AnimatedIconName = keyof typeof ICON_PATHS;

interface AnimatedIconProps {
  name: AnimatedIconName;
  size?: number;
  color: string;
  accentColor?: string;
}

function Layer({ d, color, size }: { d: string; color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={StyleSheet.absoluteFill}>
      <Path d={d} fill={color} fillRule="evenodd" clipRule="evenodd" />
    </Svg>
  );
}

function Frame({ size, children }: { size: number; children: ReactNode }) {
  return <View style={{ width: size, height: size }}>{children}</View>;
}

function EyeIcon({ size, color }: { size: number; color: string }) {
  const [eye] = ICON_PATHS.eye;
  const lid = useSharedValue(1);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const blink = withSequence(
      withTiming(0.08, { duration: 90, easing: Easing.in(Easing.quad) }),
      withTiming(1, { duration: 140, easing: Easing.out(Easing.quad) }),
    );
    lid.value = withDelay(300, withSequence(blink, withDelay(120, blink), withDelay(700, blink)));
  }, [lid, reduced]);

  const blinkStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: lid.value }] }));

  return (
    <Frame size={size}>
      <Animated.View style={[StyleSheet.absoluteFill, blinkStyle]}>
        <Layer d={eye} color={color} size={size} />
      </Animated.View>
    </Frame>
  );
}

function BookIcon({ size, color }: { size: number; color: string }) {
  const [cover, pages] = ICON_PATHS.book;
  const tilt = useSharedValue(-14);
  const fill = useSharedValue(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      tilt.value = 0;
      fill.value = 1;
      return;
    }
    tilt.value = withSpring(0, { damping: 6, stiffness: 140 });
    fill.value = withDelay(250, withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) }));
  }, [tilt, fill, reduced]);

  const coverStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.value}deg` }] }));
  const pagesStyle = useAnimatedStyle(() => ({
    transformOrigin: ['25%', '50%', 0],
    transform: [{ scaleX: fill.value }],
  }));

  return (
    <Frame size={size}>
      <Animated.View style={[StyleSheet.absoluteFill, coverStyle]}>
        <Layer d={cover} color={color} size={size} />
        <Animated.View style={[StyleSheet.absoluteFill, pagesStyle]}>
          <Layer d={pages} color={color} size={size} />
        </Animated.View>
      </Animated.View>
    </Frame>
  );
}

function MapPointIcon({ size, color }: { size: number; color: string }) {
  const [pin] = ICON_PATHS['map-point'];
  const drop = useSharedValue(-size * 0.5);
  const squash = useSharedValue(1);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      drop.value = 0;
      return;
    }
    drop.value = withSpring(0, { damping: 7, stiffness: 180 });
    squash.value = withDelay(
      180,
      withSequence(withTiming(0.8, { duration: 90 }), withSpring(1, { damping: 5, stiffness: 220 })),
    );
  }, [drop, squash, reduced]);

  const style = useAnimatedStyle(() => ({
    transformOrigin: ['50%', '100%', 0],
    transform: [{ translateY: drop.value }, { scaleY: squash.value }, { scaleX: 2 - squash.value }],
  }));

  return (
    <Frame size={size}>
      <Animated.View style={[StyleSheet.absoluteFill, style]}>
        <Layer d={pin} color={color} size={size} />
      </Animated.View>
    </Frame>
  );
}

function LightbulbIcon({ size, color, accentColor }: { size: number; color: string; accentColor: string }) {
  const [bulb] = ICON_PATHS.lightbulb;
  const glow = useSharedValue(0);
  const swing = useSharedValue(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    swing.value = withSequence(
      withTiming(-12, { duration: 120 }),
      withTiming(10, { duration: 140 }),
      withTiming(-6, { duration: 120 }),
      withTiming(0, { duration: 120 }),
    );
    glow.value = withDelay(
      300,
      withSequence(withTiming(1, { duration: 160 }), withTiming(0.2, { duration: 120 }), withTiming(0.85, { duration: 180 })),
    );
  }, [glow, swing, reduced]);

  const bulbStyle = useAnimatedStyle(() => ({
    transformOrigin: ['50%', '10%', 0],
    transform: [{ rotate: `${swing.value}deg` }],
  }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value, transform: [{ scale: 0.6 + glow.value * 0.4 }] }));

  return (
    <Frame size={size}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            left: size * 0.22,
            top: size * 0.1,
            width: size * 0.56,
            height: size * 0.56,
            borderRadius: size,
            backgroundColor: accentColor,
          },
          glowStyle,
        ]}
      />
      <Animated.View style={[StyleSheet.absoluteFill, bulbStyle]}>
        <Layer d={bulb} color={color} size={size} />
      </Animated.View>
    </Frame>
  );
}

function PlayIcon({ size, color }: { size: number; color: string }) {
  const [play] = ICON_PATHS.play;
  const push = useSharedValue(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    push.value = withDelay(
      250,
      withRepeat(
        withSequence(withTiming(1, { duration: 160 }), withSpring(0, { damping: 6, stiffness: 200 })),
        2,
      ),
    );
  }, [push, reduced]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: (push.value * 3 * size) / 24 }, { scale: 1 - push.value * 0.08 }],
  }));

  return (
    <Frame size={size}>
      <Animated.View style={[StyleSheet.absoluteFill, style]}>
        <Layer d={play} color={color} size={size} />
      </Animated.View>
    </Frame>
  );
}

export function AnimatedIcon({ name, size = 32, color, accentColor = color }: AnimatedIconProps) {
  switch (name) {
    case 'eye':
      return <EyeIcon size={size} color={color} />;
    case 'book':
      return <BookIcon size={size} color={color} />;
    case 'map-point':
      return <MapPointIcon size={size} color={color} />;
    case 'lightbulb':
      return <LightbulbIcon size={size} color={color} accentColor={accentColor} />;
    case 'play':
      return <PlayIcon size={size} color={color} />;
  }
}
