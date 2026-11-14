import { ReactNode, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SharedValue, useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Defs, Path, Text, TextPath } from 'react-native-svg';

import { fonts } from '@theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface ArcHeaderProps {
  title: string;
  color: string;
  backgroundColor: string;
  textColor: string;
  height?: number;
  fontSize?: number;
  start?: number;
  end?: number;
  topInset?: number;
  icon?: ReactNode;
  iconSize?: number;
  animatedColor?: SharedValue<string>;
}

export const ARC_HEADER_HEIGHT = 140;

type Point = [number, number];
type Segment = [Point, Point, Point, Point];

function segments(width: number, base: number, peak: number, start: number, end: number): Segment[] {
  const a = width * start;
  const b = width * end;
  const span = b - a;
  const mid = a + span / 2;
  return [
    [[0, base], [a / 3, base], [(a * 2) / 3, base], [a, base]],
    [[a, base], [a + span * 0.18, base], [a + span * 0.28, peak], [mid, peak]],
    [[mid, peak], [b - span * 0.28, peak], [b - span * 0.18, base], [b, base]],
    [[b, base], [b + (width - b) / 3, base], [b + ((width - b) * 2) / 3, base], [width, base]],
  ];
}

function edgePath(list: Segment[]) {
  return list.reduce(
    (d, [, c1, c2, p]) => `${d} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p[0]} ${p[1]}`,
    `M${list[0][0][0]} ${list[0][0][1]}`,
  );
}

function offsetPath(list: Segment[], distance: number, steps = 24) {
  const points: Point[] = [];
  list.forEach(([p0, p1, p2, p3], index) => {
    for (let i = index === 0 ? 0 : 1; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
      const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
      const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
      const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
      const length = Math.hypot(dx, dy) || 1;
      points.push([x - (dy / length) * distance, y + (dx / length) * distance]);
    }
  });
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
}

export function ArcHeader({
  title,
  color,
  backgroundColor,
  textColor,
  height = ARC_HEADER_HEIGHT,
  fontSize = 26,
  start = 0.12,
  end = 0.88,
  topInset = 0,
  icon,
  iconSize = 32,
  animatedColor,
}: ArcHeaderProps) {
  const [width, setWidth] = useState(0);

  const fillProps = useAnimatedProps(() => (animatedColor ? { fill: animatedColor.value } : {}));
  const stripStyle = useAnimatedStyle(() => (animatedColor ? { backgroundColor: animatedColor.value } : {}));
  const total = height + topInset;
  const base = topInset + 62;
  const peak = topInset + 26;
  const edge = width > 0 ? segments(width, base, peak, start, end) : [];

  const onLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.width;
    if (next !== width) setWidth(next);
  };

  return (
    <View style={{ height: total, backgroundColor }} onLayout={onLayout}>
      {width > 0 ? (
        <>
          <Svg width={width} height={total} style={StyleSheet.absoluteFill}>
            <AnimatedPath d={`${edgePath(edge)} L${width} ${total} L0 ${total} Z`} fill={color} animatedProps={fillProps} />
          </Svg>
          <Animated.View style={[styles.strip, { backgroundColor: color }, stripStyle]} />

          <Animated.View
            key={title}
            entering={FadeIn.duration(250)}
            exiting={FadeOut.duration(150)}
            style={StyleSheet.absoluteFill}
          >
            <Svg width={width} height={total}>
              <Defs>
                <Path id="arc-title" d={offsetPath(edge, fontSize + 12)} />
              </Defs>
              <Text fill={textColor} fontFamily={fonts.someTimeLater} fontSize={fontSize} textAnchor="middle">
                <TextPath href="#arc-title" startOffset="50%">
                  {title}
                </TextPath>
              </Text>
            </Svg>
          </Animated.View>

          {icon ? (
            <Animated.View
              key={`icon-${title}`}
              entering={FadeIn.duration(150)}
              exiting={FadeOut.duration(120)}
              style={{
                position: 'absolute',
                top: peak + fontSize + 22,
                left: width / 2 - iconSize / 2,
                width: iconSize,
                height: iconSize,
              }}
            >
              {icon}
            </Animated.View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -1,
    height: 3,
  },
});
