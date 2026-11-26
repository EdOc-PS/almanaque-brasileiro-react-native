import { useState } from 'react';
import { LayoutChangeEvent, Linking, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { GlobalText } from '@ui/GlobalText';
import author from '@/database/author.json';
import { CodeIcon } from '@solar-icons/react-native/bold/code';
import { GlobalIcon } from '@solar-icons/react-native/bold/global';

const LINK_ICONS = { global: GlobalIcon, code: CodeIcon };

type Wave = 'sharp' | 'soft' | 'round';

interface Reference {
  title: string;
  author: string;
  description: string;
  url?: string;
}

interface ReferencesFooterProps {
  references: Reference[];
  color: string;
  textColor: string;
  accentColor: string;
  wave?: Wave;
  minHeight?: number;
}

const EDGE_HEIGHT = 36;
const WAVELENGTH = 56;
const SHARP_WAVELENGTH = 120;
const SHARP_PEAKS = [2, 14, 6, 18, 9];

function edge(width: number, wave: Wave) {
  const count = Math.max(2, Math.round(width / (wave === 'sharp' ? SHARP_WAVELENGTH : WAVELENGTH)));
  const step = width / count;
  const base = EDGE_HEIGHT;
  let d = `M0 ${wave === 'soft' ? base - 13 : base}`;

  for (let i = 0; i < count; i++) {
    const x = i * step;
    const mid = x + step / 2;
    const end = x + step;

    if (wave === 'sharp') {
      const peak = SHARP_PEAKS[i % SHARP_PEAKS.length];
      d += ` Q${x + step * 0.4} ${base} ${mid} ${peak} Q${end - step * 0.4} ${base} ${end} ${base}`;
    } else if (wave === 'round') {
      d += ` A${step / 2} ${EDGE_HEIGHT - 10} 0 0 1 ${end} ${base}`;
    } else {
      d += ` Q${x + step / 4} ${base - 26} ${mid} ${base - 13} Q${end - step / 4} ${base} ${end} ${base - 13}`;
    }
  }

  return `${d} L${width} ${base + 2} L0 ${base + 2} Z`;
}

export function ReferencesFooter({
  references,
  color,
  textColor,
  accentColor,
  wave = 'soft',
  minHeight = 0,
}: ReferencesFooterProps) {
  const [width, setWidth] = useState(0);

  const onLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.width;
    if (next !== width) setWidth(next);
  };

  return (
    <View onLayout={onLayout} style={styles.container}>
      <View style={styles.edge}>
        {width > 0 ? (
          <Svg width={width} height={EDGE_HEIGHT + 2}>
            <Path d={edge(width, wave)} fill={color} />
          </Svg>
        ) : null}
      </View>

      <View style={[styles.body, { backgroundColor: color, minHeight }]}>
        <GlobalText font="some-time-later" style={[styles.heading, { color: textColor }]}>
          REFERÊNCIAS
        </GlobalText>

        {references.map((reference) => {
          const url = reference.url;
          return (
            <Pressable
              key={reference.title}
              disabled={!url}
              onPress={url ? () => Linking.openURL(url) : undefined}
              style={styles.item}
            >
              <GlobalText bold style={[styles.title, { color: textColor }]}>
                {reference.title}
              </GlobalText>
              <GlobalText style={[styles.author, { color: accentColor }]}>{reference.author}</GlobalText>
              <GlobalText style={[styles.description, { color: textColor }]}>{reference.description}</GlobalText>
              {url ? (
                <GlobalText bold style={[styles.link, { color: accentColor }]}>
                  ABRIR FONTE
                </GlobalText>
              ) : null}
            </Pressable>
          );
        })}

        <View style={[styles.credit, { borderTopColor: accentColor }]}>
          <GlobalText style={[styles.creditText, { color: textColor }]}>
            Desenvolvido por{' '}
            <GlobalText bold style={{ color: textColor }}>
              {author.name}
            </GlobalText>
          </GlobalText>
          <View style={styles.creditLinks}>
            {author.links
              .filter((link) => link.url)
              .map((link) => {
                const Icon = LINK_ICONS[link.icon as keyof typeof LINK_ICONS] ?? GlobalIcon;
                return (
                  <Pressable
                    key={link.id}
                    onPress={() => Linking.openURL(link.url)}
                    style={[styles.creditBadge, { backgroundColor: accentColor }]}
                  >
                    <Icon size={18} color={color} />
                    <GlobalText bold style={[styles.creditBadgeText, { color }]}>
                      {link.label}
                    </GlobalText>
                  </Pressable>
                );
              })}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: -EDGE_HEIGHT,
  },
  edge: {
    height: EDGE_HEIGHT,
    marginBottom: -1,
  },
  body: {
    paddingHorizontal: 40,
    paddingTop: 28,
    paddingBottom: 130,
    gap: 24,
  },
  heading: {
    fontSize: 36,
  },
  item: {
    gap: 2,
  },
  title: {
    fontSize: 20,
  },
  author: {
    fontSize: 18,
  },
  description: {
    fontSize: 16,
    lineHeight: 20,
    marginTop: 4,
  },
  credit: {
    marginTop: 12,
    paddingTop: 24,
    borderTopWidth: 2,
    gap: 14,
  },
  creditText: {
    fontSize: 16,
  },
  creditLinks: {
    flexDirection: 'row',
    gap: 10,
  },
  creditBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  creditBadgeText: {
    fontSize: 14,
  },
  link: {
    fontSize: 12,
    letterSpacing: 1,
    marginTop: 6,
  },
});
