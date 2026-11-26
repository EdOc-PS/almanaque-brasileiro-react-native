import { StyleSheet } from 'react-native';

export const HERO_HEIGHT = 500;

export const styles = StyleSheet.create({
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
