import { Image, ImageSourcePropType, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { SharedValue, measure, useAnimatedRef, useAnimatedStyle } from 'react-native-reanimated';

interface ParallaxMosaicProps {
  back: ImageSourcePropType;
  front: ImageSourcePropType;
  scrollY: SharedValue<number>;
  height?: number;
  frontSpeed?: number;
  backSpeed?: number;
}

export function ParallaxMosaic({
  back,
  front,
  scrollY,
  height = 340,
  frontSpeed = 0.22,
  backSpeed = -0.04,
}: ParallaxMosaicProps) {
  const { height: screenHeight } = useWindowDimensions();
  const ref = useAnimatedRef<View>();

  const distance = (_scroll: number) => {
    'worklet';
    const box = measure(ref);
    if (!box) return 0;
    const offset = box.pageY + box.height / 2 - screenHeight / 2;
    return Math.max(-screenHeight, Math.min(screenHeight, offset));
  };

  const frontStyle = useAnimatedStyle(() => ({ transform: [{ translateY: distance(scrollY.value) * frontSpeed }] }));
  const backStyle = useAnimatedStyle(() => ({ transform: [{ translateY: distance(scrollY.value) * backSpeed }] }));

  return (
    <View ref={ref} style={[styles.container, { height }]}>
      <Animated.View style={[styles.back, { height: height * 0.88 }, backStyle]}>
        <Image source={back} style={styles.image} resizeMode="cover" />
      </Animated.View>

      <Animated.View style={[styles.front, { top: height * 0.38, height: height * 0.62 }, frontStyle]}>
        <Image source={front} style={styles.image} resizeMode="cover" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginTop: 24,
  },
  back: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '62%',
    borderTopLeftRadius: 999,
    borderTopRightRadius: 999,
    overflow: 'hidden',
  },
  front: {
    position: 'absolute',
    left: 0,
    width: '46%',
    borderBottomLeftRadius: 999,
    borderBottomRightRadius: 999,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
