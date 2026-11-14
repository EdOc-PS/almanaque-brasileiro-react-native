import data from './characters.json';

export type SectionKind = 'dropcap' | 'paragraph' | 'traits' | 'numbered';
export type FooterWave = 'sharp' | 'soft' | 'round';

export interface CharacterDecoration {
  shape: 'burst' | 'star' | 'sparkles' | 'moon' | 'flower' | 'sunburst' | 'fire' | 'fire-white' | 'drop' | 'dot';
  size: number;
  left: number;
  top: number;
  rotate?: number;
  color: string;
  coreColor?: string;
}

export interface CharacterTheme {
  main: string;
  background: string;
  surface: string;
  footer: string;
  accent: string;
  title: string;
  text: string;
  card: string;
  onAccent: string;
  onFooter: string;
  badge: string;
  badgeLabel: string;
  badgeValue: string;
  nickname?: string;
  dividerStar?: string;
  footerAccent?: string;
}

export interface CharacterSection {
  title: string;
  icon: string;
  kind: SectionKind;
  text?: string;
  items?: string[];
  quote?: { text: string; source: string };
  traits?: { text: string; icon: string }[];
  showFacts?: boolean;
  mosaic?: boolean;
}

export interface CharacterReference {
  title: string;
  author: string;
  description: string;
  url?: string;
}

export interface Character {
  id: string;
  name: string;
  kicker: string;
  titleLines: string[];
  nickname: string;
  biomes: string[];
  theme: CharacterTheme;
  footerWave: FooterWave;
  decorations: CharacterDecoration[];
  hero?: { height?: number; top?: number; right?: number; rotate?: number };
  facts: { label: string; value: string }[];
  sections: CharacterSection[];
  video: { id: string; intro: string } | null;
  references: CharacterReference[];
}

export const characters = data as Character[];

export function getCharacter(id: string) {
  return characters.find((character) => character.id === id) ?? characters[0];
}
