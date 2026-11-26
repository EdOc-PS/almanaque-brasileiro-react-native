import AsyncStorage from '@react-native-async-storage/async-storage';

import { ChatMessage, ChatMood } from '@/services/chat';

export type StoredBubble = { role: ChatMessage['role'] | 'notice'; content: string; at: string; mood?: ChatMood };

export type StoredChat = {
  bubbles: StoredBubble[];
  history: ChatMessage[];
  summary?: string;
};

const MAX_BUBBLES = 200;
const keyFor = (characterId: string) => `chat:${characterId}`;

export async function loadChat(characterId: string): Promise<StoredChat | undefined> {
  try {
    const raw = await AsyncStorage.getItem(keyFor(characterId));
    if (!raw) return undefined;
    const data = JSON.parse(raw) as StoredChat;
    if (!Array.isArray(data.bubbles) || !Array.isArray(data.history)) return undefined;
    return data;
  } catch {
    return undefined;
  }
}

export async function saveChat(characterId: string, chat: StoredChat) {
  try {
    const data: StoredChat = { ...chat, bubbles: chat.bubbles.slice(-MAX_BUBBLES) };
    await AsyncStorage.setItem(keyFor(characterId), JSON.stringify(data));
  } catch {}
}

export async function clearChat(characterId: string) {
  try {
    await AsyncStorage.removeItem(keyFor(characterId));
  } catch {}
}
