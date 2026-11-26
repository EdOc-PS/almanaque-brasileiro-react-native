import { GoogleGenAI } from '@google/genai';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';

import { getCharacter, getCharacters } from './characters.js';
import { compactConversation, needsCompaction } from './compact.js';
import { buildSystemPrompt } from './prompt.js';
import { isOffensive, isRolePlayAttempt, validateMessages, validateSummary } from './validation.js';

const PORT = Number(process.env.PORT ?? 3333);
const MODEL = process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite';
const COOLDOWN_SECONDS = 5;

const ROLE_PLAY_REPLY =
  'Ah, eu sou só o Tio Barnabé, e é assim que eu gosto de ser! Não troco de personagem nem de jeito de conversar. Que tal me perguntar sobre alguma lenda do nosso folclore?';

const OFFENSIVE_REPLY = 'Opa, opa! Aqui na minha varanda a gente conversa com respeito. Vamos manter a prosa educada, combinado?';

const OFF_TOPIC_TAG = /^\s*\[FORA\]\s*/i;

if (!process.env.GEMINI_API_KEY) {
  console.error('GEMINI_API_KEY não definida. Crie o arquivo server/.env (veja .env.example).');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

const chatLimiter = rateLimit({
  windowMs: 60_000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Muitas perguntas seguidas. Espere um minutinho e tente de novo.' },
});

const cooldown = rateLimit({
  windowMs: COOLDOWN_SECONDS * 1000,
  limit: 1,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: `Calma! Espere ${COOLDOWN_SECONDS} segundos entre uma pergunta e outra.` },
});

const toContents = (messages) =>
  messages.map((message) => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.content }],
  }));

app.post('/chat', cooldown, chatLimiter, async (req, res) => {
  const { characterId, messages: rawMessages, summary: rawSummary } = req.body ?? {};
  const current = characterId ? getCharacter(characterId) : undefined;

  const { messages, question, error } = validateMessages(rawMessages);
  if (error) {
    return res.status(400).json({ error });
  }

  const summaryCheck = validateSummary(rawSummary);
  if (summaryCheck.error) {
    return res.status(400).json({ error: summaryCheck.error });
  }

  if (isOffensive(question)) {
    return res.json({ reply: OFFENSIVE_REPLY, mood: 'angry' });
  }

  if (isRolePlayAttempt(question)) {
    return res.json({ reply: ROLE_PLAY_REPLY });
  }

  try {
    let summary = summaryCheck.summary;
    let history = messages;
    let compacted;

    if (needsCompaction(messages)) {
      const result = await compactConversation(ai, MODEL, messages, summary);
      summary = result.summary;
      history = result.recent;
      compacted = { summary, keep: result.recent.length };
    }

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: toContents(history),
      config: {
        systemInstruction: buildSystemPrompt(getCharacters(), current, summary),
        maxOutputTokens: 500,
        temperature: 0.7,
      },
    });

    const text = response.text ?? '';
    const offTopic = OFF_TOPIC_TAG.test(text);
    const reply = text.replace(OFF_TOPIC_TAG, '').trim();

    return res.json({
      reply,
      ...(offTopic ? { mood: 'surprised' } : {}),
      ...(compacted ? { compacted } : {}),
    });
  } catch (error) {
    if (error?.status === 429) {
      return res.status(429).json({ error: 'O Tio Barnabé está descansando agora. Tente de novo mais tarde.' });
    }
    console.error('Erro ao chamar o Gemini:', error);
    return res.status(502).json({ error: 'Não consegui falar com o Tio Barnabé agora. Tente de novo.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor do Almanaque rodando na porta ${PORT} (modelo ${MODEL})`);
});
