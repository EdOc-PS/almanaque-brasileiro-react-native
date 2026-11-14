import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import Burst from '@assets/images/decorations/burst.svg';
import Dot from '@assets/images/decorations/dot.svg';
import Drop from '@assets/images/decorations/drop.svg';
import Flower from '@assets/images/decorations/flower.svg';
import Moon from '@assets/images/decorations/moon.svg';
import Sparkles from '@assets/images/decorations/sparkles.svg';
import Star from '@assets/images/decorations/star.svg';
import Sunburst from '@assets/images/decorations/sunburst.svg';

const SHAPES = {
  burst: Burst,
  star: Star,
  sparkles: Sparkles,
  moon: Moon,
  flower: Flower,
  sunburst: Sunburst,
  drop: Drop,
  dot: Dot,
};

const FIRE_OUTER =
  'M44 0 C50 18 46 30 54 40 C58 32 58 26 56 20 C70 34 80 56 78 80 C76 104 60 120 40 120 C18 120 2 104 2 82 C2 62 12 48 18 36 C20 44 22 48 26 52 C26 32 32 14 44 0 Z';
const FIRE_CORE = 'M42 52 C46 64 58 72 56 90 C55 100 48 106 40 106 C31 106 24 99 24 88 C24 74 36 70 42 52 Z';

export type DecorationShape = keyof typeof SHAPES | 'fire' | 'fire-white';

export interface HeroDecoration {
  shape: DecorationShape;
  size: number;
  left: number;
  top: number;
  rotate?: number;
  color: string;
  coreColor?: string;
}

interface HeroDecorationsProps {
  items: HeroDecoration[];
}

interface FireShapeProps {
  size: number;
  color: string;
  coreColor: string;
  style: StyleProp<ViewStyle>;
}

function FireShape({ size, color, coreColor, style }: FireShapeProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 120" style={style}>
      <Path d={FIRE_OUTER} fill={color} />
      <Path d={FIRE_CORE} fill={coreColor} />
    </Svg>
  );
}

export function HeroDecorations({ items }: HeroDecorationsProps) {
  return (
    <>
      {items.map(({ shape, size, left, top, rotate = 0, color, coreColor }) => {
        const key = `${shape}-${left}-${top}`;
        const style = [styles.item, { left, top, transform: [{ rotate: `${rotate}deg` }] }];

        if (shape === 'fire' || shape === 'fire-white') {
          const core = coreColor ?? (shape === 'fire-white' ? '#FFFFFF' : '#0A1749');
          return <FireShape key={key} size={size} color={color} coreColor={core} style={style} />;
        }

        const Shape = SHAPES[shape] ?? Star;
        return <Shape key={key} width={size} height={size} color={color} style={style} />;
      })}
    </>
  );
}

const styles = StyleSheet.create({
  item: {
    position: 'absolute',
  },
});
