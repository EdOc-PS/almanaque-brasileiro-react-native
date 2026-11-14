import { RouteProp, useRoute } from '@react-navigation/native';
import { useRef, useState } from 'react';
import {
  Image,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  SharedValue,
  SlideInRight,
  interpolate,
  interpolateColor,
  useDerivedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { VideoPlayer } from '@ui/VideoPlayer';

import { Character, getCharacter } from '@/database';
import { page, palette } from '@theme';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { getIcon } from '@/database/icons';
import { CharacterImages, characterImages } from '@/database/images';
import type { RootStackParamList } from '@/routes';
import { useAppNavigation } from '@/utils/navigation';
import { GlobalText } from '@ui/GlobalText';
import { LetterReveal } from '@ui/LetterReveal';
import { RichText, parseRich } from '@ui/RichText';
import { FactBadge } from '@ui/FactBadge';
import { DropCapParagraph } from '@ui/DropCapParagraph';
import { PullQuote } from '@ui/PullQuote';
import { TraitCards } from '@ui/TraitCards';
import { NumberedList } from '@ui/NumberedList';
import { SectionDivider } from '@layout/SectionDivider';
import { Reveal } from '@layout/Reveal';
import { AnimatedIcon, AnimatedIconName } from '@ui/AnimatedIcons';
import { ARC_HEADER_HEIGHT, ArcHeader } from '@layout/ArcHeader';
import { ParallaxMosaic } from '@layout/ParallaxMosaic';
import { ReferencesFooter } from '@layout/ReferencesFooter';
import { HeroDecorations } from '@layout/HeroDecorations';

const HERO_HEIGHT = 500;

const VIDEO_TITLE = 'ASSISTA';

export default function Legend() {
  const route = useRoute<RouteProp<RootStackParamList, 'Legend'>>();
  const character = getCharacter(route.params.characterId);

  return <LegendContent character={character} images={characterImages[character.id]} />;
}

interface LegendContentProps {
  character: Character;
  images?: CharacterImages;
  progress?: SharedValue<number>;
  onClose?: () => void;
}

export function LegendContent({ character, images, progress, onClose }: LegendContentProps) {
  const { theme, sections, video, facts } = character;
  const heroLayout = { height: HERO_HEIGHT, top: 0, right: -100, rotate: 0, ...character.hero };
  const { width, height } = useWindowDimensions();
  const opened = useSharedValue(1);
  const reveal = progress ?? opened;
  const animatedEntrance = !progress;

  const imageParallax = useAnimatedStyle(() => ({
    transform: [
      { translateY: -(1 - reveal.value) * height * 0.55 },
      { translateX: (1 - reveal.value) * width * 0.5 },
    ],
  }));

  const decorationsParallax = useAnimatedStyle(() => ({
    opacity: interpolate(reveal.value, [0.2, 0.9], [0, 1], 'clamp'),
    transform: [{ translateY: -(1 - reveal.value) * height * 0.3 }],
  }));

  const titleParallax = useAnimatedStyle(() => ({
    opacity: interpolate(reveal.value, [0.35, 0.85], [0, 1], 'clamp'),
    transform: [{ translateY: -(1 - reveal.value) * height * 0.7 }],
  }));
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState(0);
  const bodyTop = useRef(0);
  const contentTop = useRef(0);
  const sectionTops = useRef<number[]>([]);
  const scrollY = useSharedValue(0);
  const navigation = useAppNavigation();
  const dragStart = useRef(0);
  const headerTop = useSharedValue(0);
  const contentHeight = useSharedValue(1);
  const headerColor = useDerivedValue(() =>
    interpolateColor(scrollY.value - headerTop.value, [0, Math.max(contentHeight.value, 1)], [page.surface, page.bottom]),
  );

  const titles = [...sections.map((section) => section.title), ...(video ? [VIDEO_TITLE] : [])];
  const icons = [...sections.map((section) => section.icon), ...(video ? ['play'] : [])] as AnimatedIconName[];
  const paragraphStyle = [styles.paragraph, { color: page.text }];
  const dropCapStyle = [styles.dropCap, { color: theme.main }];

  const onBodyLayout = (event: LayoutChangeEvent) => {
    bodyTop.current = event.nativeEvent.layout.y;
    headerTop.value = event.nativeEvent.layout.y;
  };

  const onContentLayout = (event: LayoutChangeEvent) => {
    contentTop.current = event.nativeEvent.layout.y;
    contentHeight.value = event.nativeEvent.layout.height;
  };

  const onSectionLayout = (index: number, event: LayoutChangeEvent) => {
    sectionTops.current[index] = event.nativeEvent.layout.y;
  };

  const updateCurrent = (offset: number) => {
    const line = offset + insets.top + ARC_HEADER_HEIGHT + 40;
    let next = 0;
    sectionTops.current.forEach((top, index) => {
      if (bodyTop.current + contentTop.current + top <= line) next = index;
    });
    setCurrent((previous) => (previous === next ? previous : next));
  };

  const onDragStart = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    dragStart.current = event.nativeEvent.contentOffset.y;
  };

  const onDragEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const atTop = dragStart.current <= 1 && event.nativeEvent.contentOffset.y <= 1;
    if (!atTop) return;
    if (onClose) onClose();
    else if (navigation.canGoBack()) navigation.goBack();
  };

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
    scheduleOnRN(updateCurrent, event.contentOffset.y);
  });

  const stickyStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: Math.max(0, scrollY.value - headerTop.value) }],
  }));

  return (
    <Animated.ScrollView
      style={[styles.screen, { backgroundColor: page.top }]}
      contentContainerStyle={styles.scrollContent}
      onScroll={onScroll}
      onScrollBeginDrag={onDragStart}
      onScrollEndDrag={onDragEnd}
      overScrollMode="always"
      scrollEventThrottle={16}
    >

      <View style={styles.hero}>
        <Animated.View style={[StyleSheet.absoluteFill, decorationsParallax]}>
          <HeroDecorations items={character.decorations} />
        </Animated.View>

        {/* Imagem que aparece no canto da tela, ira ter animações */}
        {images ? (
          <Animated.View
            style={[
              styles.heroImage,
              {
                height: heroLayout.height,
                width: heroLayout.height * images.heroRatio,
                top: heroLayout.top,
                right: heroLayout.right,
              },
            ]}
            entering={
              animatedEntrance ? SlideInRight.delay(200).duration(1100).easing(Easing.out(Easing.cubic)) : undefined
            }
          >
            <Animated.View style={[styles.heroImageFill, imageParallax]}>
              <Image
                source={images.hero}
                style={[styles.heroImageFill, { transform: [{ rotate: `${heroLayout.rotate}deg` }] }]}
              />
            </Animated.View>
          </Animated.View>
        ) : null}

        {/* Nome do personagem */}
        <Animated.View style={titleParallax}>
          <Animated.View
            style={[styles.heroDash, { backgroundColor: theme.accent }]}
            entering={animatedEntrance ? FadeIn.delay(200) : undefined}
          />

          {animatedEntrance ? (
            <>
              <LetterReveal
                text={character.kicker}
                font="some-time-later"
                style={[styles.heroKicker, { color: theme.accent }]}
                delay={300}
              />
              <LetterReveal
                text={character.titleLines.join('\n')}
                font="some-time-later"
                style={[styles.heroName, { color: theme.main }]}
                delay={650}
              />
            </>
          ) : (
            <>
              <GlobalText font="some-time-later" style={[styles.heroKicker, { color: theme.accent }]}>
                {character.kicker}
              </GlobalText>
              <GlobalText font="some-time-later" style={[styles.heroName, { color: theme.main }]}>
                {character.titleLines.join('\n')}
              </GlobalText>
            </>
          )}

          <Animated.View entering={animatedEntrance ? FadeIn.delay(1300).duration(600) : undefined}>
            <GlobalText bold style={[styles.heroNickname, { color: theme.nickname ?? page.text }]}>
              {character.nickname}
            </GlobalText>
          </Animated.View>
        </Animated.View>
      </View>

      {/* Texto */}
      <View onLayout={onBodyLayout} style={styles.body}>
        <Animated.View style={[styles.sticky, stickyStyle]}>
          <ArcHeader
            title={titles[current]}
            color={page.surface}
            animatedColor={headerColor}
            backgroundColor={page.top}
            textColor={theme.main}
            topInset={insets.top}
            icon={<AnimatedIcon name={icons[current]} size={32} color={theme.main} accentColor={theme.main} />}
          />
        </Animated.View>

        <View onLayout={onContentLayout} style={styles.content}>
          <Svg style={StyleSheet.absoluteFill} viewBox="0 0 1 1" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="page-fade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={page.surface} />
                <Stop offset="1" stopColor={page.bottom} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="1" height="1" fill="url(#page-fade)" />
          </Svg>
          {sections.map((section, index) => (
            <View key={section.title} onLayout={(event) => onSectionLayout(index, event)}>
              {index > 0 ? <SectionDivider color={page.text} starColor={theme.dividerStar ?? theme.accent} scrollY={scrollY} /> : null}
              <View style={styles.section}>
                {section.kind === 'dropcap' && section.text ? (
                  <Reveal scrollY={scrollY}>
                    <DropCapParagraph text={section.text} capStyle={dropCapStyle} textStyle={paragraphStyle} />
                  </Reveal>
                ) : null}
                {section.kind === 'paragraph' && section.text ? (
                  <Reveal scrollY={scrollY}>
                    <RichText segments={parseRich(section.text)} style={paragraphStyle} />
                  </Reveal>
                ) : null}
                {section.kind === 'traits' && section.traits ? (
                  <TraitCards
                    items={section.traits.map((trait) => ({ text: trait.text, icon: getIcon(trait.icon) }))}
                    scrollY={scrollY}
                    cardColor={page.card}
                    accentColor={theme.main}
                    iconColor={palette.white}
                    textColor={page.text}
                  />
                ) : null}
                {section.kind === 'numbered' && section.items ? (
                  <NumberedList
                    items={section.items}
                    scrollY={scrollY}
                    accentColor={theme.main}
                    lineColor={page.line}
                    textColor={page.text}
                  />
                ) : null}
                {section.quote ? (
                  <Reveal scrollY={scrollY}>
                    <PullQuote
                      text={section.quote.text}
                      source={section.quote.source}
                      accentColor={theme.main}
                      textColor={page.text}
                    />
                  </Reveal>
                ) : null}
                {section.showFacts ? (
                  <Reveal scrollY={scrollY} style={styles.facts}>
                    {facts.map((fact) => (
                      <View key={fact.label} style={styles.factsRow}>
                        <FactBadge
                          label={fact.label}
                          value={fact.value}
                          color={theme.main}
                          labelColor={theme.badgeLabel}
                          valueColor={theme.badgeValue}
                        />
                      </View>
                    ))}
                  </Reveal>
                ) : null}
                {section.mosaic && images?.mosaic ? (
                  <ParallaxMosaic back={images.mosaic.back} front={images.mosaic.front} scrollY={scrollY} />
                ) : null}
              </View>
            </View>
          ))}

          {video ? (
            <View onLayout={(event) => onSectionLayout(sections.length, event)}>
              <SectionDivider color={page.text} starColor={theme.dividerStar ?? theme.accent} scrollY={scrollY} />
              <Reveal scrollY={scrollY}>
                <DropCapParagraph text={video.intro} capStyle={dropCapStyle} textStyle={paragraphStyle} />
              </Reveal>
              <Reveal scrollY={scrollY} style={styles.video}>
                <View style={[styles.videoBackdrop, { backgroundColor: theme.main }]} />
                <VideoPlayer height={(width - 80) * (9 / 16)} videoId={video.id} />
              </Reveal>
            </View>
          ) : null}
        </View>

        <ReferencesFooter
          references={character.references}
          color={page.footer}
          textColor={palette.white}
          accentColor={theme.accent}
          wave={character.footerWave}
          minHeight={height * 0.6}
        />
      </View>

    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  hero: {
    height: HERO_HEIGHT,
    paddingLeft: 40,
    paddingTop: 50,
  },
  heroImage: {
    zIndex: 10,
    position: 'absolute',
  },
  heroImageFill: {
    width: '100%',
    height: '100%',
  },
  heroDash: {
    width: 28,
    height: 4,
    borderRadius: 2,
    marginBottom: 12,
  },
  heroKicker: {
    fontSize: 32,
  },
  heroName: {
    fontSize: 80,
    lineHeight: 80,
  },
  heroNickname: {
    fontSize: 20,
    marginTop: -12,
    textTransform: 'uppercase',
  },
  body: {
    flexGrow: 1,
  },
  sticky: {
    zIndex: 10,
  },
  content: {
    flexGrow: 1,
    marginTop: -2,
    paddingHorizontal: 40,
    paddingTop: 20,
    paddingBottom: 110,
    gap: 20,
  },
  section: {
    gap: 8,
  },
  paragraph: {
    fontSize: 22,
    lineHeight: 24,
    textAlign: 'justify',
  },
  facts: {
    gap: 4,
    marginTop: 4,
  },
  factsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dropCap: {
    fontSize: 80,
  },
  video: {
    marginTop: 32,
    marginBottom: 12,
  },
  videoBackdrop: {
    position: 'absolute',
    top: -5.6,
    bottom: -5.6,
    left: -4.5,
    right: -4.5,
    transform: [{ rotate: '-1.7deg' }],
  },
});
