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
const ATTEMPT_TIMEOUT = 20_000;
const WAKE_LIMIT = 90_000;
const RETRY_DELAY = 6_000;
const WAKING_STATUS = new Set([502, 503, 504]);

export class ChatError extends Error {}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(path: string, init?: RequestInit) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT);
  try {
    return await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function withWakeRetry(path: string, init: RequestInit | undefined, onWaking?: () => void) {
  const started = Date.now();
  let notified = false;

  while (true) {
    try {
      const response = await request(path, init);
      const json = response.headers.get('content-type')?.includes('application/json');
      if (!WAKING_STATUS.has(response.status) && json) return response;
      if (!WAKING_STATUS.has(response.status) && !json && response.ok) return response;
    } catch {}

    if (Date.now() - started > WAKE_LIMIT) return undefined;
    if (!notified) {
      notified = true;
      onWaking?.();
    }
    await wait(RETRY_DELAY);
  }
}

export function wakeServer() {
  withWakeRetry('/health', undefined).catch(() => {});
}

export async function sendChat(
  params: { characterId?: string; messages: ChatMessage[]; summary?: string },
  onWaking?: () => void,
): Promise<ChatResponse> {
  const response = await withWakeRetry(
    '/chat',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(params) },
    onWaking,
  );

  if (!response) {
    throw new ChatError('Não consegui encontrar o Tio Barnabé. Verifique sua conexão e tente de novo.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ChatError(data.error ?? 'Não consegui falar com o Tio Barnabé agora. Tente de novo.');
  }
  return data as ChatResponse;
}
