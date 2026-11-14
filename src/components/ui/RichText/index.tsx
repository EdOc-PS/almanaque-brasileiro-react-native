import { StyleProp, TextProps, TextStyle } from 'react-native';

import { GlobalText } from '@ui/GlobalText';

export type RichSegment = { text: string; bold: boolean };

export function parseRich(text: string): RichSegment[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('**') && part.endsWith('**')
        ? { text: part.slice(2, -2), bold: true }
        : { text: part, bold: false },
    );
}

export function plainText(segments: RichSegment[]) {
  return segments.map((segment) => segment.text).join('');
}

export function sliceRich(segments: RichSegment[], start: number, end = Infinity): RichSegment[] {
  const result: RichSegment[] = [];
  let position = 0;
  for (const segment of segments) {
    const from = Math.max(start - position, 0);
    const to = Math.min(end - position, segment.text.length);
    if (to > from) result.push({ text: segment.text.slice(from, to), bold: segment.bold });
    position += segment.text.length;
  }
  return result;
}

interface RichTextProps extends TextProps {
  segments: RichSegment[];
  style?: StyleProp<TextStyle>;
}

export function RichText({ segments, style, ...rest }: RichTextProps) {
  return (
    <GlobalText {...rest} style={style}>
      {segments.map((segment, index) =>
        segment.bold ? (
          <GlobalText key={index} bold style={style}>
            {segment.text}
          </GlobalText>
        ) : (
          segment.text
        ),
      )}
    </GlobalText>
  );
}
