import { StyleProp, StyleSheet, TextStyle, View } from 'react-native';
import Animated, { Easing, FadeIn } from 'react-native-reanimated';

import { GlobalText } from '@ui/GlobalText';

interface LetterRevealProps {
  text: string;
  font?: 'glacial' | 'some-time-later';
  bold?: boolean;
  style?: StyleProp<TextStyle>;
  delay?: number;
  stagger?: number;
}

export function LetterReveal({ text, font, bold, style, delay = 0, stagger = 60 }: LetterRevealProps) {
  let index = 0;

  return (
    <View>
      {text.split('\n').map((line, lineIndex) => (
        <View key={lineIndex} style={styles.line}>
          {[...line].map((char, charIndex) => {
            const order = index++;
            return (
              <Animated.View
                key={charIndex}
                entering={FadeIn.delay(delay + order * stagger).duration(500).easing(Easing.out(Easing.quad))}
              >
                <GlobalText font={font} bold={bold} style={style}>
                  {char}
                </GlobalText>
              </Animated.View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
  },
});
