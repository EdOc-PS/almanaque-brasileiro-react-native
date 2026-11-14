import { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import { SharedValue } from 'react-native-reanimated';

import { palette } from '@theme';
import { RichText, parseRich } from '@ui/RichText';
import { Reveal } from '@layout/Reveal';

export type TraitIcon = ComponentType<{ size?: number; color?: string }>;

export interface Trait {
  text: string;
  icon: TraitIcon;
}

interface TraitCardsProps {
  items: Trait[];
  scrollY: SharedValue<number>;
  cardColor?: string;
  accentColor?: string;
  iconColor?: string;
  textColor?: string;
}

export function TraitCards({
  items,
  scrollY,
  cardColor = palette.lime,
  accentColor = palette.red,
  iconColor = palette.white,
  textColor = palette.navy,
}: TraitCardsProps) {
  return (
    <View style={styles.list}>
      {items.map(({ text, icon: Icon }, index) => (
        <Reveal key={text} scrollY={scrollY} delay={index * 80}>
          <View style={[styles.card, { backgroundColor: cardColor }]}>
            <View style={[styles.iconBadge, { backgroundColor: accentColor }]}>
              <Icon size={20} color={iconColor} />
            </View>
            <RichText segments={parseRich(text)} style={[styles.text, { color: textColor }]} />
          </View>
        </Reveal>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: palette.lime,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    fontSize: 22,
    lineHeight: 26,
    color: palette.navy,
  },
});
