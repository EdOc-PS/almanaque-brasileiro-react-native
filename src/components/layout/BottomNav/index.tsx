import { ArrowUpIcon } from '@solar-icons/react-native/bold/arrow-up';
import { ChatRoundDotsIcon } from '@solar-icons/react-native/bold/chat-round-dots';
import { GalleryIcon } from '@solar-icons/react-native/bold/gallery';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { chat, page } from '@theme';
import { GlobalText } from '@ui/GlobalText';

export type BottomNavTab = 'legend' | 'gallery' | 'chat';

interface BottomNavProps {
  color: string;
  active: BottomNavTab;
  onTop: () => void;
  onChat: () => void;
  floating?: boolean;
  dark?: boolean;
}

export function BottomNav({ color, active, onTop, onChat, floating = false, dark = false }: BottomNavProps) {
  const insets = useSafeAreaInsets();
  const tint = (tab: BottomNavTab) => (active === tab ? color : dark ? chat.muted : '#9AA0B4');

  return (
    <View style={[styles.bar, dark && styles.dark, floating && styles.floating, { paddingBottom: insets.bottom + 8 }]}>
      <Pressable onPress={onTop} style={styles.item} accessibilityLabel="Lenda">
        <ArrowUpIcon size={26} color={tint('legend')} />
        <GlobalText bold style={[styles.label, { color: tint('legend') }]}>
          LENDA
        </GlobalText>
      </Pressable>

      <View style={[styles.item, styles.disabled]} accessibilityLabel="Fotos (em breve)">
        <GalleryIcon size={26} color={tint('gallery')} />
        <GlobalText bold style={[styles.label, { color: tint('gallery') }]}>
          FOTOS
        </GlobalText>
      </View>

      <Pressable onPress={onChat} style={styles.item} accessibilityLabel="Conversar com o Tio Barnabé">
        <ChatRoundDotsIcon size={26} color={tint('chat')} />
        <GlobalText bold style={[styles.label, { color: tint('chat') }]}>
          BARNABÉ
        </GlobalText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 10,
    backgroundColor: page.top,
    shadowColor: page.text,
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  dark: {
    backgroundColor: chat.background,
  },
  floating: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  label: {
    fontSize: 11,
    letterSpacing: 1,
  },
  disabled: {
    opacity: 0.5,
  },
});
