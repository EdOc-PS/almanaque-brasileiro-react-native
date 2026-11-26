export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export type ChatMood = 'angry' | 'surprised';

export interface ChatResponse {
  reply: string;
  mood?: ChatMood;
  compacted?: { summary: string; keep: number };
}

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3333';

export class ChatError extends Error {}

export async function sendChat(params: {
  characterId?: string;
  messages: ChatMessage[];
  summary?: string;
}): Promise<ChatResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
  } catch {
    throw new ChatError('Não consegui encontrar o Tio Barnabé. Verifique sua conexão.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ChatError(data.error ?? 'Não consegui falar com o Tio Barnabé agora. Tente de novo.');
  }
  return data as ChatResponse;
}
