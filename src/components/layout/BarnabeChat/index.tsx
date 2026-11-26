import { CloseCircleIcon } from '@solar-icons/react-native/bold/close-circle';
import { ComponentRef, useEffect, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import BarnabeFaceA from '@assets/images/barnabe/barnabe-1.png';
import BarnabeFaceB from '@assets/images/barnabe/barnabe-2.png';
import BarnabeAngry from '@assets/images/barnabe/barnabe-bravo.png';
import BarnabeSurprised from '@assets/images/barnabe/barnabe-surpreso.png';
import { ChatError, ChatMessage, ChatMood, sendChat, wakeServer } from '@/services/chat';
import { StoredBubble, clearChat, loadChat, saveChat } from '@/services/chatStorage';
import { TrashBinTrashIcon } from '@solar-icons/react-native/bold/trash-bin-trash';
import { chat } from '@theme';
import { GlobalText } from '@ui/GlobalText';
import { RichText, parseRich } from '@ui/RichText';

const COOLDOWN_SECONDS = 5;
const MAX_LENGTH = 500;
const FACES = [BarnabeFaceA, BarnabeFaceB];

type Bubble = StoredBubble;

interface BarnabeChatProps {
  onClose: () => void;
  characterId: string;
  characterName: string;
  color: string;
}

const timestamp = () => new Date().toISOString();

function suggestionsFor(name: string) {
  return [
    `Me conte mais sobre ${name}`,
    `Conte uma piada sobre ${name}`,
    `Quais lendas são parecidas com ${name}?`,
    `Qual a curiosidade mais estranha sobre ${name}?`,
  ];
}

const displayName = (name: string) =>
  name
    .toLowerCase()
    .split(/([\s-])/)
    .map((part) => (part.length > 2 ? part.charAt(0).toUpperCase() + part.slice(1) : part))
    .join('');

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

function formatDay(iso: string, today: string) {
  const date = new Date(iso);
  const day = date.toDateString();
  const yesterday = new Date(new Date(today).getTime() - 86_400_000).toDateString();
  if (day === new Date(today).toDateString()) return 'Hoje';
  if (day === yesterday) return 'Ontem';
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

const MOOD_FACES: Record<ChatMood, number> = { angry: BarnabeAngry, surprised: BarnabeSurprised };

function Avatar({ face, mood, size = 36 }: { face: number; mood?: ChatMood; size?: number }) {
  return (
    <Image
      source={mood ? MOOD_FACES[mood] : FACES[face % FACES.length]}
      style={{ width: size, height: size, borderRadius: size / 2 }}
    />
  );
}

function TalkingAvatar() {
  const [face, setFace] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setFace((value) => value + 1), 450);
    return () => clearInterval(timer);
  }, []);

  return <Avatar face={face} />;
}

function Dot({ delay, color }: { delay: number; color: string }) {
  const lift = useSharedValue(0);

  useEffect(() => {
    lift.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-6, { duration: 280, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 280, easing: Easing.in(Easing.quad) }),
          withTiming(0, { duration: 260 }),
        ),
        -1,
      ),
    );
  }, [delay, lift]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }));

  return <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />;
}

function TypingDots({ color }: { color: string }) {
  return (
    <View style={styles.dots}>
      <Dot delay={0} color={color} />
      <Dot delay={140} color={color} />
      <Dot delay={280} color={color} />
    </View>
  );
}

function PaperPlane({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Path d="M3.4 20.4 21 12 3.4 3.6 3.39 10.13 15 12 3.39 13.87z" fill={color} />
    </Svg>
  );
}

export function BarnabeChat({ onClose, characterId, characterName, color }: BarnabeChatProps) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [summary, setSummary] = useState<string | undefined>();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [today] = useState(timestamp);
  const [restored, setRestored] = useState(false);
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    wakeServer();
  }, []);

  useEffect(() => {
    let active = true;
    loadChat(characterId).then((stored) => {
      if (!active) return;
      if (stored) {
        setBubbles(stored.bubbles);
        setHistory(stored.history);
        setSummary(stored.summary);
      }
      setRestored(true);
    });
    return () => {
      active = false;
    };
  }, [characterId]);

  useEffect(() => {
    if (!restored || loading) return;
    saveChat(characterId, { bubbles, history, summary });
  }, [restored, loading, characterId, bubbles, history, summary]);

  const reset = () => {
    if (loading) return;
    setBubbles([]);
    setHistory([]);
    setSummary(undefined);
    clearChat(characterId);
  };

  const name = displayName(characterName);
  const waiting = cooldown > 0;
  const canSend = input.trim().length >= 2 && !loading && !waiting;

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [bubbles, loading]);

  const send = async (text: string) => {
    const question = text.trim();
    if (question.length < 2 || loading || waiting) return;

    const nextHistory: ChatMessage[] = [...history, { role: 'user', content: question }];
    setBubbles((current) => [...current, { role: 'user', content: question, at: timestamp() }]);
    setHistory(nextHistory);
    setInput('');
    setLoading(true);
    setCooldown(COOLDOWN_SECONDS);

    try {
      const response = await sendChat({ characterId, messages: nextHistory, summary }, () => setWaking(true));
      const reply: ChatMessage = { role: 'assistant', content: response.reply };
      setBubbles((current) => [...current, { ...reply, at: timestamp(), mood: response.mood }]);
      if (response.mood) {
        setHistory(history);
      } else if (response.compacted) {
        setSummary(response.compacted.summary);
        setHistory([...nextHistory.slice(-response.compacted.keep), reply]);
      } else {
        setHistory([...nextHistory, reply]);
      }
    } catch (error) {
      const message = error instanceof ChatError ? error.message : 'Algo deu errado. Tente de novo.';
      setBubbles((current) => [...current, { role: 'notice', content: message, at: timestamp() }]);
      setHistory(nextHistory.slice(0, -1));
    } finally {
      setLoading(false);
      setWaking(false);
    }
  };

  let replyCount = 0;

  return (
    <KeyboardAvoidingView style={[styles.screen, { paddingTop: insets.top }]} behavior="padding">
      <View style={styles.header}>
        <Avatar face={0} size={44} />
        <View style={styles.headerText}>
          <GlobalText font="some-time-later" style={[styles.title, { color }]}>
            TIO BARNABÉ
          </GlobalText>
          <GlobalText style={styles.subtitle}>Contador de causos do Brasil</GlobalText>
        </View>
        {bubbles.length > 0 ? (
          <Pressable onPress={reset} hitSlop={8} accessibilityLabel="Apagar conversa">
            <TrashBinTrashIcon size={28} color={chat.muted} />
          </Pressable>
        ) : null}
        <Pressable onPress={onClose} hitSlop={8} accessibilityLabel="Fechar conversa">
          <CloseCircleIcon size={32} color={color} />
        </Pressable>
      </View>

      <ScrollView ref={scrollRef} style={styles.list} contentContainerStyle={styles.listContent}>
        {bubbles.length === 0 ? (
          <View style={styles.welcome}>
            <GlobalText style={styles.welcomeText}>
              Puxa uma cadeira! Eu sou o Tio Barnabé e conheço causos de todos os cantos do Brasil. Pergunte o que quiser
              sobre o nosso folclore, ou comece por aqui:
            </GlobalText>
            {suggestionsFor(name).map((suggestion) => (
              <Pressable
                key={suggestion}
                onPress={() => send(suggestion)}
                style={[styles.suggestion, { borderColor: color }]}
              >
                <GlobalText bold style={[styles.suggestionText, { color }]}>
                  {suggestion}
                </GlobalText>
              </Pressable>
            ))}
          </View>
        ) : null}

        {bubbles.map((bubble, index) => {
          const previous = bubbles[index - 1];
          const newDay = !previous || new Date(previous.at).toDateString() !== new Date(bubble.at).toDateString();
          const separator = newDay ? (
            <GlobalText bold style={styles.day}>
              {formatDay(bubble.at, today)}
            </GlobalText>
          ) : null;

          if (bubble.role === 'notice') {
            return (
              <View key={index}>
                {separator}
                <GlobalText style={styles.notice}>{bubble.content}</GlobalText>
              </View>
            );
          }

          const mine = bubble.role === 'user';
          const face = mine ? 0 : replyCount++;

          return (
            <View key={index}>
              {separator}
              <View style={[styles.row, mine && styles.rowMine]}>
                {!mine ? <Avatar face={face} mood={bubble.mood} /> : null}
                <View style={[styles.bubbleColumn, mine && styles.bubbleColumnMine]}>
                  <View style={[styles.bubble, mine ? [styles.mine, { backgroundColor: color }] : styles.theirs]}>
                    <RichText segments={parseRich(bubble.content)} style={styles.bubbleText} />
                  </View>
                  <GlobalText style={styles.time}>{formatTime(bubble.at)}</GlobalText>
                </View>
              </View>
            </View>
          );
        })}

        {loading ? (
          <View style={styles.row}>
            <TalkingAvatar />
            <View style={[styles.bubble, styles.theirs, styles.typing]}>
              <TypingDots color={color} />
            </View>
          </View>
        ) : null}
        {loading && waking ? (
          <GlobalText style={styles.notice}>O Tio Barnabé estava cochilando na rede… já já ele responde!</GlobalText>
        ) : null}
      </ScrollView>

      <View style={styles.composer}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Pergunte ao Tio Barnabé…"
          placeholderTextColor={chat.muted}
          style={styles.input}
          maxLength={MAX_LENGTH}
          multiline
        />
        <Pressable
          onPress={() => send(input)}
          disabled={!canSend}
          style={[styles.send, { backgroundColor: color, opacity: canSend ? 1 : 0.4 }]}
          accessibilityLabel="Enviar pergunta"
        >
          <PaperPlane color={chat.background} />
        </Pressable>
      </View>
      {waiting && !loading ? (
        <GlobalText style={[styles.cooldown, { bottom: 72 }]}>Aguarde {cooldown}s para a próxima pergunta</GlobalText>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: chat.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 28,
  },
  subtitle: {
    fontSize: 14,
    color: chat.muted,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 20,
    gap: 14,
  },
  welcome: {
    gap: 10,
  },
  welcomeText: {
    fontSize: 18,
    lineHeight: 24,
    color: chat.text,
    marginBottom: 6,
  },
  suggestion: {
    borderWidth: 2,
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
  },
  suggestionText: {
    fontSize: 15,
  },
  day: {
    alignSelf: 'center',
    fontSize: 12,
    letterSpacing: 1,
    color: chat.muted,
    marginVertical: 6,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  rowMine: {
    justifyContent: 'flex-end',
  },
  bubbleColumn: {
    maxWidth: '80%',
    gap: 4,
  },
  bubbleColumnMine: {
    alignItems: 'flex-end',
  },
  bubble: {
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  mine: {
    borderBottomRightRadius: 6,
  },
  theirs: {
    backgroundColor: chat.surface,
    borderBottomLeftRadius: 6,
  },
  bubbleText: {
    fontSize: 17,
    lineHeight: 23,
    color: chat.text,
  },
  time: {
    fontSize: 11,
    color: chat.muted,
    paddingHorizontal: 4,
  },
  typing: {
    paddingVertical: 16,
    marginBottom: 18,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  notice: {
    alignSelf: 'center',
    textAlign: 'center',
    fontSize: 14,
    color: chat.muted,
    paddingHorizontal: 12,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: chat.background,
  },
  input: {
    flex: 1,
    minHeight: 46,
    maxHeight: 120,
    borderRadius: 23,
    paddingHorizontal: 18,
    paddingVertical: 11,
    fontSize: 16,
    color: chat.text,
    backgroundColor: chat.surface,
  },
  send: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cooldown: {
    position: 'absolute',
    alignSelf: 'center',
    fontSize: 13,
    color: chat.muted,
  },
});
