// Kết nối AI (Gemini hoặc OpenAI) bằng API key người dùng dán vào Cài đặt.
// Key chỉ lưu trên máy (localStorage) và gọi thẳng từ trình duyệt tới nhà cung cấp.

import { conversationPrompt, readReply, replySchema } from './conversation.js';
import { TURNS } from '../content/conversations.js';

export const AI_DEFAULT_MODEL = { gemini: 'gemini-2.5-flash', openai: 'gpt-4.1-mini' };

export const hasAI = (ai) => !!(ai && ai.key && ai.key.trim().length > 10);

async function callJSON(ai, system, user, signal = undefined) {
  const provider = ai.provider || 'gemini';
  const model = (ai.model || '').trim() || AI_DEFAULT_MODEL[provider];
  let text;
  if (provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ai.key.trim()}` },
      body: JSON.stringify({
        model,
        temperature: 0.8,
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `OpenAI lỗi ${res.status}`);
    text = data.choices?.[0]?.message?.content;
  } else {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': ai.key.trim() },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.8 },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `Gemini lỗi ${res.status}`);
    text = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('');
  }
  if (!text) throw new Error('AI không trả về nội dung');
  try {
    return JSON.parse(text.replace(/^```(json)?|```$/g, '').trim());
  } catch {
    throw new Error('AI trả về dữ liệu không đúng định dạng, thử lại nhé');
  }
}

export async function testKey(ai) {
  const r = await callJSON(ai, 'Reply in JSON.', 'Return {"ok": true}');
  return !!r;
}

const LESSON_SHAPE = `{
  "topic": "English topic title",
  "topicVi": "Tên chủ đề tiếng Việt",
  "listening": [ // exactly 4 items
    { "lines": [{"s":"A","t":"..."},{"s":"B","t":"..."}], "vi": "Vietnamese translation of all lines",
      "q": "English question about the main idea or a keyword", "options": ["...","...","..."], "answer": 0 }
  ],
  "shadowing": [ { "t": "short natural sentence (5-10 words)", "vi": "nghĩa" } ], // exactly 4
  "reflex": [ { "q": "a question someone asks you", "vi": "nghĩa", "frame": "sentence frame with ...", "sample": "natural sample answer" } ], // exactly 3
  "vocab": [ { "w": "word or phrase", "ipa": "/IPA/", "pos": "danh từ|động từ|tính từ|trạng từ|cụm động từ|thành ngữ|cụm từ",
               "vi": "nghĩa ngắn", "ex": "example sentence", "exVi": "dịch ví dụ" } ], // exactly 4, taken from today's sentences
  "reading": { "title": "tiêu đề tiếng Việt", "text": "a 50-80 word message, email or notice",
               "gloss": { "word or phrase from text (lowercase)": "nghĩa ngắn" }, // 10-15 entries
               "questions": [ { "q": "...", "options": ["...","...","..."], "answer": 1 } ] }, // exactly 2
  "writing": { "prompt": "yêu cầu viết 2-3 câu bằng tiếng Việt", "promptEn": "English version",
               "words": [ { "w": "vocab word", "match": ["lowercase substring to check"] } ], // exactly 2, from vocab
               "sample": "sample answer of 2-3 sentences" }
}`;

export async function generateLesson(ai, { level, topics, dayNumber, avoid = [] }) {
  const system = `You are an expert English teacher for Vietnamese adults. You create short daily lessons for a cozy farming game app. Learners focus on listening and speaking (natural, everyday spoken English), level ${level}. Return ONLY valid JSON matching the shape given, no comments.`;
  const user = `Create lesson day ${dayNumber}. Preferred topics: ${topics}.
Pick ONE specific everyday situation within those topics that is different from: ${avoid.join('; ') || 'none'}.
Rules: natural spoken English people really use, contractions OK, no rare words; keep each listening item under 35 words; distractor options must be plausible; answer is the 0-based index of the correct option and vary its position; Vietnamese must be natural.
JSON shape (comments only explain counts):
${LESSON_SHAPE}`;
  const l = await callJSON(ai, system, user);
  const ok = l && Array.isArray(l.listening) && l.listening.length >= 2 && Array.isArray(l.shadowing) && l.shadowing.length >= 2
    && Array.isArray(l.reflex) && l.reflex.length >= 1 && Array.isArray(l.vocab) && l.vocab.length >= 1 && l.reading?.text && l.writing?.prompt;
  if (!ok) throw new Error('Bài AI tạo ra bị thiếu phần, thử lại nhé');
  l.listening = l.listening.filter((x) => Array.isArray(x.lines) && Array.isArray(x.options) && x.options[x.answer] != null);
  l.reading.questions = (l.reading.questions || []).filter((x) => Array.isArray(x.options) && x.options[x.answer] != null);
  l.reading.gloss = Object.fromEntries(Object.entries(l.reading.gloss || {}).map(([k, v]) => [k.toLowerCase(), v]));
  l.writing.words = (l.writing.words || []).map((w) => ({ w: w.w, match: (w.match?.length ? w.match : [w.w]).map((m) => m.toLowerCase()) }));
  l.ai = true;
  return l;
}

const FEEDBACK_SHAPE = `{
  "score": 0-100,
  "corrected": "the learner's text rewritten correctly and naturally, keeping their meaning",
  "mistakes": [ { "wrong": "exact wrong part", "right": "fix", "why": "giải thích ngắn bằng tiếng Việt" } ],
  "natural": "one more natural way a native speaker would say it",
  "tip": "một lời khuyên ngắn bằng tiếng Việt"
}`;

export async function gradeWriting(ai, { text, prompt, words, level }) {
  const system = `You are a friendly English teacher for Vietnamese learners (level ${level}). Correct grammar, word choice and naturalness. Be encouraging. Return ONLY JSON.`;
  const user = `Task: ${prompt}\nRequired words: ${words.join(', ')}\nLearner wrote: """${text}"""\nIf there are no mistakes, return an empty mistakes array.\nJSON shape:\n${FEEDBACK_SHAPE}`;
  return callJSON(ai, system, user);
}

export async function gradeSpeaking(ai, { question, answer, level }) {
  const system = `You are a friendly English speaking coach for Vietnamese learners (level ${level}). The learner's answer came from speech recognition, so ignore capitalization and punctuation; focus on grammar, word choice and whether it answers the question naturally. Return ONLY JSON.`;
  const user = `Question: ${question}\nLearner said: """${answer}"""\nJSON shape:\n${FEEDBACK_SHAPE}`;
  return callJSON(ai, system, user);
}

export async function defineWord(ai, { word, sentence }) {
  const system = 'You are a concise English–Vietnamese dictionary. Return ONLY JSON.';
  const user = `Explain the word or phrase "${word}" as used in: "${sentence}".
JSON: { "w": "base form", "ipa": "/IPA (US)/", "pos": "danh từ|động từ|tính từ|trạng từ|cụm động từ|thành ngữ|giới từ|cụm từ", "vi": "nghĩa ngắn trong ngữ cảnh", "ex": "a new simple example sentence", "exVi": "dịch ví dụ" }`;
  return callJSON(ai, system, user);
}

// Send only the conversation, never the learner's profile or personal key, to the app server.
export async function askRosie(payload, personalAI, signal) {
  const last = payload.pairs.length === TURNS;
  if (personalAI) {
    const { system, user } = conversationPrompt(payload);
    return readReply(await callJSON(personalAI, system, user, signal), last);
  }
  const response = await fetch('/api/conversation', {
    method: 'POST', signal, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (response.status === 403) throw new Error('disabled');
  if (!response.ok) throw new Error(response.status === 429 ? 'busy' : 'unavailable');
  return readReply(await response.json(), last);
}

// Only offer the Prompt API when a model is already installed. No implicit downloads.
const localOptions = {
  expectedInputs: [{ type: 'text', languages: ['en'] }],
  expectedOutputs: [{ type: 'text', languages: ['en'] }],
};
export async function hasLocalModel() {
  try { return (await globalThis.LanguageModel?.availability(localOptions)) === 'available'; }
  catch { return false; }
}

export async function askLocalRosie(payload, signal) {
  const { system, user } = conversationPrompt(payload, true);
  const session = await globalThis.LanguageModel.create({
    ...localOptions, signal, initialPrompts: [{ role: 'system', content: system }],
  });
  try {
    const raw = await session.prompt(user, { signal, responseConstraint: replySchema(true) });
    return readReply(JSON.parse(raw), payload.pairs.length === TURNS, true);
  } finally {
    session.destroy();
  }
}
