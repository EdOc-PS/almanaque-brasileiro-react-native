import { Text, TextProps } from 'react-native';

import { colors, fonts } from '@theme';

interface GlobalTextProps extends TextProps {
  font?: 'glacial' | 'some-time-later';
  bold?: boolean;
}

export function GlobalText({ style, font = 'glacial', bold = false, ...rest }: GlobalTextProps) {
  const fontFamily =
    font === 'some-time-later' ? fonts.someTimeLater : bold ? fonts.glacialBold : fonts.glacialRegular;

  return <Text {...rest} style={[{ fontFamily, color: colors.text }, style]} />;
}
