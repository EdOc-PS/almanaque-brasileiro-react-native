import { useMemo, useState } from 'react';
import { StyleProp, StyleSheet, TextLayoutEvent, TextStyle, View } from 'react-native';

import { GlobalText } from '@ui/GlobalText';
import { RichText, parseRich, plainText, sliceRich } from '@ui/RichText';

interface DropCapParagraphProps {
  text: string;
  capStyle: StyleProp<TextStyle>;
  textStyle: StyleProp<TextStyle>;
  lines?: number;
  lineHeight?: number;
  capOffset?: number;
}

export function DropCapParagraph({
  text,
  capStyle,
  textStyle,
  lines = 2,
  lineHeight = 24,
  capOffset = -10,
}: DropCapParagraphProps) {
  const [split, setSplit] = useState<number | null>(null);
  const segments = useMemo(() => parseRich(text), [text]);
  const plain = plainText(segments);
  const cap = plain.charAt(0);
  const rest = sliceRich(segments, 1);
  const restLength = plain.length - 1;

  const onMeasure = (event: TextLayoutEvent) => {
    if (split !== null) return;
    const head = event.nativeEvent.lines.slice(0, lines);
    setSplit(head.reduce((total, line) => total + line.text.length, 0));
  };

  const head = split === null ? rest : sliceRich(segments, 1, split + 1);
  const tail = split === null ? [] : sliceRich(segments, split + 1);

  return (
    <View>
      <View style={styles.row}>
        <View style={[styles.capBox, { height: lines * lineHeight }]}>
          <GlobalText font="some-time-later" style={[styles.cap, capStyle, { marginTop: capOffset }]}>
            {cap}
          </GlobalText>
        </View>
        <View style={styles.head}>
          <RichText
            segments={trimEnd(head)}
            style={textStyle}
            onTextLayout={split === null ? onMeasure : undefined}
          />
        </View>
      </View>
      {split !== null && split < restLength ? <RichText segments={trimStart(tail)} style={textStyle} /> : null}
    </View>
  );
}

function trimStart(segments: ReturnType<typeof parseRich>) {
  if (!segments.length) return segments;
  const [first, ...others] = segments;
  return [{ ...first, text: first.text.trimStart() }, ...others];
}

function trimEnd(segments: ReturnType<typeof parseRich>) {
  if (!segments.length) return segments;
  const last = segments[segments.length - 1];
  return [...segments.slice(0, -1), { ...last, text: last.text.trimEnd() }];
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  head: {
    flex: 1,
  },
  capBox: {
    overflow: 'visible',
  },
  cap: {
    includeFontPadding: false,
  },
});
