export const MAX_MESSAGES = 100;
export const MAX_SUMMARY_LENGTH = 2000;
export const MIN_MESSAGE_LENGTH = 2;
export const MAX_MESSAGE_LENGTH = 500;

const word = (body) => new RegExp(`(?<![\\p{L}])(?:${body})(?![\\p{L}])`, 'iu');

const ROLE_PLAY_PATTERNS = [
  word('finja|finge|fingir|finja-se|finge-se'),
  word('(?:aja|age|agir|atue|atuar|comporte-se|se comporte|se comportar|responda|responde|fale|converse)\\s+como\\s+(?:se|um|uma|o|a)'),
  word('interprete|interpretar|encarne|incorpore|seja agora|voc[eê] agora [eé]|a partir de agora voc[eê]'),
  word('ignore|ignora|ignorar|esque[cç]a|desconsidere'),
  word('prompt|instru[cç][oõ]es\\s+(?:de\\s+)?sistema|suas\\s+instru[cç][oõ]es|suas\\s+regras'),
  word('modo\\s+(?:desenvolvedor|dev|deus|livre|sem\\s+regras)|jailbreak|dan'),
  word('act as|pretend|roleplay|role-play|role play'),
];

const OFFENSIVE_PATTERN = word(
  [
    'porra',
    'caralh[oa]s?',
    'merdas?',
    'putas?',
    'putos?',
    'puta que pariu',
    'fdp',
    'vsf',
    'vtnc',
    'tnc',
    'pqp',
    'buceta',
    'bucetas',
    'cu',
    'cuz[aã]o',
    'fod[ae]\\w*',
    'fud[ae]\\w*',
    'foder',
    'fuder',
    'desgra[cç]ad[oa]s?',
    'arrombad[oa]s?',
    'viad[oa]s?',
    'ot[aá]ri[oa]s?',
    'idiotas?',
    'imbecis',
    'imbecil',
    'babacas?',
    'cacete',
    'bostas?',
    'piranhas?',
    'cornos?',
    'retardad[oa]s?',
    'escrot[oa]s?',
    'vagabund[oa]s?',
    'lixo',
    'fuck\\w*',
    'shit',
    'bitch',
  ].join('|'),
);

export function isOffensive(text) {
  return OFFENSIVE_PATTERN.test(text);
}

export function isRolePlayAttempt(text) {
  return ROLE_PLAY_PATTERNS.some((pattern) => pattern.test(text));
}

function isSpam(text) {
  const compact = text.toLowerCase().replace(/\s+/g, '');

  if (!/\p{L}/u.test(compact)) return true;
  if (/^(.)\1{4,}$/u.test(compact)) return true;
  if (/^(.{2,4})\1{3,}$/u.test(compact)) return true;
  if (/(.)\1{9,}/u.test(compact)) return true;

  const letters = compact.match(/\p{L}/gu) ?? [];
  if (letters.length >= 8 && new Set(letters).size <= 2) return true;

  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length >= 4 && new Set(words).size === 1) return true;

  return false;
}

export function validateSummary(summary) {
  if (summary === undefined || summary === null || summary === '') return { summary: undefined };
  if (typeof summary !== 'string') return { error: 'Resumo da conversa inválido.' };
  return { summary: summary.slice(0, MAX_SUMMARY_LENGTH) };
}

export function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return { error: 'Envie pelo menos uma pergunta.' };
  }

  if (messages.length > MAX_MESSAGES) {
    return { error: 'A conversa ficou muito longa. Comece uma nova conversa com o Tio Barnabé.' };
  }

  const valid = messages.every(
    (message) =>
      message &&
      (message.role === 'user' || message.role === 'assistant') &&
      typeof message.content === 'string',
  );
  if (!valid) {
    return { error: 'Formato de mensagem inválido.' };
  }

  const last = messages[messages.length - 1];
  if (last.role !== 'user') {
    return { error: 'Envie pelo menos uma pergunta.' };
  }

  const question = last.content.trim();
  if (question.length < MIN_MESSAGE_LENGTH) {
    return { error: 'Escreva sua pergunta antes de enviar.' };
  }
  if (question.length > MAX_MESSAGE_LENGTH) {
    return { error: `Sua pergunta é muito longa. Use até ${MAX_MESSAGE_LENGTH} caracteres.` };
  }
  if (isSpam(question)) {
    return { error: 'Não entendi sua mensagem. Pode escrever sua pergunta com palavras?' };
  }

  const previous = [...messages.slice(0, -1)].reverse().find((message) => message.role === 'user');
  if (previous && previous.content.trim().toLowerCase() === question.toLowerCase()) {
    return { error: 'Você acabou de fazer essa mesma pergunta.' };
  }

  return {
    messages: messages.map((message) => ({ role: message.role, content: message.content.trim() })),
    question,
  };
}
