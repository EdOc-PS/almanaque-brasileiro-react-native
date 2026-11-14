import { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { palette } from '@theme';
import { GlobalText } from '@ui/GlobalText';

interface PullQuoteProps {
  text: string;
  source: string;
  accentColor?: string;
  textColor?: string;
}

const LINE_WIDTH = 12;
const AMPLITUDE = 2;
const WAVELENGTH = 22;
const STROKE = 3;

function verticalWave(height: number) {
  const center = LINE_WIDTH / 2;
  const length = height - STROKE * 2;
  const waves = Math.max(1, Math.round(length / WAVELENGTH));
  const half = length / (waves * 2);
  let d = `M${center} ${STROKE}`;
  for (let i = 0; i < waves * 2; i++) {
    const y = STROKE + half * i;
    const peak = center + (i % 2 === 0 ? -AMPLITUDE : AMPLITUDE) * 2;
    d += ` Q${peak} ${y + half / 2} ${center} ${y + half}`;
  }
  return d;
}

export function PullQuote({ text, source, accentColor = palette.red, textColor = palette.navy }: PullQuoteProps) {
  const [height, setHeight] = useState(0);

  const onLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.height;
    if (next !== height) setHeight(next);
  };

  return (
    <View style={styles.container} onLayout={onLayout}>
      {height > 0 ? (
        <Svg width={LINE_WIDTH} height={height} style={styles.line}>
          <Path d={verticalWave(height)} fill="none" stroke={accentColor} strokeWidth={STROKE} strokeLinecap="round" />
        </Svg>
      ) : null}

      <GlobalText bold style={[styles.mark, { color: accentColor }]}>
        “
      </GlobalText>
      <GlobalText font="some-time-later" style={[styles.text, { color: textColor }]}>
        {text}
      </GlobalText>
      <GlobalText bold style={[styles.source, { color: textColor }]}>
        — {source}
      </GlobalText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
    paddingLeft: LINE_WIDTH + 14,
  },
  line: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  mark: {
    fontSize: 60,
    lineHeight: 60,
    height: 34,
    color: palette.red,
  },
  text: {
    fontSize: 26,
    lineHeight: 30,
    color: palette.navy,
  },
  source: {
    marginTop: 8,
    fontSize: 14,
    letterSpacing: 1,
    color: palette.navy,
    textTransform: 'uppercase',
  },
});
