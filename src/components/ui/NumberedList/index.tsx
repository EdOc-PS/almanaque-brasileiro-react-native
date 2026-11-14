import { StyleSheet, View } from 'react-native';
import { SharedValue } from 'react-native-reanimated';

import { palette } from '@theme';
import { GlobalText } from '@ui/GlobalText';
import { RichText, parseRich } from '@ui/RichText';
import { Reveal } from '@layout/Reveal';

interface NumberedListProps {
  items: string[];
  scrollY: SharedValue<number>;
  accentColor?: string;
  lineColor?: string;
  textColor?: string;
}

export function NumberedList({
  items,
  scrollY,
  accentColor = palette.red,
  lineColor = palette.lime,
  textColor = palette.navy,
}: NumberedListProps) {
  return (
    <View style={styles.list}>
      {items.map((item, index) => (
        <Reveal key={item} scrollY={scrollY} delay={index * 80}>
          <View style={[styles.row, { borderBottomColor: lineColor }]}>
            <GlobalText font="some-time-later" style={[styles.number, { color: accentColor }]}>
              {String(index + 1).padStart(2, '0')}
            </GlobalText>
            <RichText segments={parseRich(item)} style={[styles.text, { color: textColor }]} />
          </View>
        </Reveal>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    paddingBottom: 14,
    borderBottomWidth: 2,
    borderBottomColor: palette.lime,
  },
  number: {
    fontSize: 40,
    lineHeight: 40,
    color: palette.red,
    minWidth: 52,
  },
  text: {
    flex: 1,
    fontSize: 20,
    lineHeight: 24,
    color: palette.navy,
  },
});
