import { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { palette } from '@theme';
import { GlobalText } from '@ui/GlobalText';

interface FactBadgeProps {
  label: string;
  value: string;
  color?: string;
  labelColor?: string;
  valueColor?: string;
}

const AMPLITUDE = 1.4;
const WAVELENGTH = 26;
const INSET = AMPLITUDE * 2 + 1;
const RADIUS = 6;

function waveEdge(x1: number, y1: number, x2: number, y2: number) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < WAVELENGTH * 0.6) return ` L${x2} ${y2}`;
  const waves = Math.max(1, Math.round(length / WAVELENGTH));
  const steps = waves * 2;
  const dx = (x2 - x1) / steps;
  const dy = (y2 - y1) / steps;
  const nx = -dy / (length / steps);
  const ny = dx / (length / steps);
  let d = '';
  for (let i = 0; i < steps; i++) {
    const sx = x1 + dx * i;
    const sy = y1 + dy * i;
    const offset = (i % 2 === 0 ? -AMPLITUDE : AMPLITUDE) * 2;
    d += ` Q${sx + dx / 2 + nx * offset} ${sy + dy / 2 + ny * offset} ${sx + dx} ${sy + dy}`;
  }
  return d;
}

function wavyRect(width: number, height: number) {
  const left = INSET;
  const top = INSET;
  const right = width - INSET;
  const bottom = height - INSET;
  const r = Math.min(RADIUS, (bottom - top) / 2);

  return [
    `M${left + r} ${top}`,
    waveEdge(left + r, top, right - r, top),
    `A${r} ${r} 0 0 1 ${right} ${top + r}`,
    waveEdge(right, top + r, right, bottom - r),
    `A${r} ${r} 0 0 1 ${right - r} ${bottom}`,
    waveEdge(right - r, bottom, left + r, bottom),
    `A${r} ${r} 0 0 1 ${left} ${bottom - r}`,
    waveEdge(left, bottom - r, left, top + r),
    `A${r} ${r} 0 0 1 ${left + r} ${top}`,
    'Z',
  ].join(' ');
}

export function FactBadge({
  label,
  value,
  color = palette.brown,
  labelColor = palette.white,
  valueColor = palette.blue,
}: FactBadgeProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width !== size.width || height !== size.height) setSize({ width, height });
  };

  return (
    <View style={styles.badge} onLayout={onLayout}>
      {size.width > 0 ? (
        <Svg width={size.width} height={size.height} style={StyleSheet.absoluteFill}>
          <Path d={wavyRect(size.width, size.height)} fill={color} />
        </Svg>
      ) : null}
      <GlobalText bold style={[styles.label, { color: labelColor }]}>
        {label}:
      </GlobalText>
      <GlobalText bold style={[styles.value, { color: valueColor }]}>
        {value}
      </GlobalText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingVertical: 10 + INSET,
    paddingHorizontal: 14 + INSET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 13,
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 14,
  },
});
