import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  SharedValue,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { characters } from '@/database';
import { characterImages } from '@/database/images';
import { LegendContent } from '@screens/Legend';
import { GlobalText } from '@ui/GlobalText';
import { page } from '@theme';

const SPRING = { damping: 26, stiffness: 170, overshootClamping: true };
const OPEN_THRESHOLD = 0.35;
const OPEN_VELOCITY = -700;
const SHEET_HIDDEN_OFFSET = 160;

export default function CharacterPicker() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState(0);
  const [settled, setSettled] = useState(0);
  const [open, setOpen] = useState(false);
  const currentRef = useRef(0);
  const progress = useSharedValue(0);
  const scrollX = useSharedValue(0);

  const character = characters[current];
  const legendCharacter = characters[settled];

  const markOpen = (value: boolean) => setOpen(value);

  const animateTo = (target: 0 | 1) => {
    'worklet';
    progress.set(withSpring(target, SPRING, (finished) => {
      if (finished) scheduleOnRN(markOpen, target === 1);
    }));
  };

  const close = () => {
    setOpen(false);
    animateTo(0);
  };

  useEffect(() => {
    if (!open) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => subscription.remove();
  });

  const pan = usePanGesture({
    activeOffsetY: [-12, 12],
    failOffsetX: [-18, 18],
    onUpdate: (event) => {
      'worklet';
      progress.set(Math.min(Math.max(-event.translationY / (height * 0.85), 0), 1));
    },
    onDeactivate: (event) => {
      'worklet';
      const shouldOpen = progress.value > OPEN_THRESHOLD || event.velocityY < OPEN_VELOCITY;
      animateTo(shouldOpen ? 1 : 0);
    },
  });

  const updateCurrent = (offsetX: number) => {
    const index = Math.round(offsetX / width);
    const next = Math.min(Math.max(index, 0), characters.length - 1);
    currentRef.current = next;
    if (next !== current) setCurrent(next);
  };

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
    scheduleOnRN(updateCurrent, event.contentOffset.x);
  });

  const onMomentumEnd = () => {
    setSettled(currentRef.current);
  };

  const nameStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.45], [1, 0], 'clamp'),
    transform: [
      { translateY: -progress.value * height * 0.35 },
      { scale: interpolate(progress.value, [0, 1], [1, 0.7]) },
    ],
  }));

  const footerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.2], [1, 0], 'clamp'),
    transform: [{ translateY: progress.value * 80 }],
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * (height + SHEET_HIDDEN_OFFSET) }],
  }));

  return (
    <View style={styles.screen}>
      <GestureDetector gesture={pan}>
        <View style={styles.screen}>
          <Animated.FlatList
            data={characters}
            keyExtractor={(item) => item.id}
            horizontal
            pagingEnabled
            scrollEnabled={!open}
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            onMomentumScrollEnd={onMomentumEnd}
            scrollEventThrottle={16}
            renderItem={({ item }) => (
              <View style={[styles.page, { width, backgroundColor: page.top }]}>
                <Animated.View style={nameStyle}>
                  <GlobalText font="some-time-later" style={[styles.name, { color: item.theme.main }]}>
                    {item.name}
                  </GlobalText>
                </Animated.View>
              </View>
            )}
          />

          <Animated.View style={[styles.footer, { paddingBottom: insets.bottom + 72 }, footerStyle]} pointerEvents="none">
            <View style={styles.dots}>
              {characters.map((item, index) => (
                <Dot key={item.id} index={index} scrollX={scrollX} width={width} color={character.theme.main} />
              ))}
            </View>

            <GlobalText bold style={[styles.hint, { color: character.theme.main }]}>
              DESLIZE PARA CIMA
            </GlobalText>
          </Animated.View>
        </View>
      </GestureDetector>

      <Animated.View style={[StyleSheet.absoluteFill, sheetStyle]} pointerEvents={open ? 'auto' : 'none'}>
        <LegendContent
          key={legendCharacter.id}
          character={legendCharacter}
          images={characterImages[legendCharacter.id]}
          progress={progress}
          onClose={close}
        />
      </Animated.View>
    </View>
  );
}

interface DotProps {
  index: number;
  scrollX: SharedValue<number>;
  width: number;
  color: string;
}

function Dot({ index, scrollX, width, color }: DotProps) {
  const style = useAnimatedStyle(() => {
    const position = scrollX.value / width;
    return {
      width: interpolate(position, [index - 1, index, index + 1], [10, 28, 10], 'clamp'),
      opacity: interpolate(position, [index - 1, index, index + 1], [0.35, 1, 0.35], 'clamp'),
    };
  });

  return <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  name: {
    fontSize: 56,
    lineHeight: 60,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    gap: 16,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    height: 10,
    borderRadius: 5,
  },
  hint: {
    fontSize: 14,
    letterSpacing: 1,
  },
});
