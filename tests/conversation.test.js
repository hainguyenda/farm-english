import { afterEach, describe, expect, it, vi } from 'vitest';
import { SCENES, scriptedLine, TURNS } from '../src/content/conversations.js';
import { conversationPrompt, readReply } from '../src/lib/conversation.js';
import { askRosie } from '../src/lib/ai.js';
import { recordConversation, rosieTotals } from '../src/engine/analytics.js';
import { defaultState, migrate } from '../src/lib/storage.js';
import handler from '../api/conversation.js';

vi.mock('@vercel/oidc', () => ({ getVercelOidcToken: async () => 'test-only' }));
afterEach(() => vi.unstubAllGlobals());

const pair = { question: SCENES[0].lines[0][0], answer: "I'd like a coffee." };
const input = { sceneId: 'cafe', level: 'A1', pairs: [pair] };
const line = { reply: 'What size?', vi: 'Cỡ nào?', hint: 'A small one.', tip: 'Bạn đã gọi món rất tự nhiên.', corrected: '' };
const chat = { choices: [{ message: { content: JSON.stringify(line) } }] };
const mockFetch = (data, status = 200) => {
  const call = vi.fn(async () => Response.json(data, { status }));
  vi.stubGlobal('fetch', call);
  return call;
};

describe('Rosie conversation', () => {
  it('offers an opening, hints for every turn and a closing in every guided scene', () => {
    for (const scene of SCENES) {
      expect(scene.lines).toHaveLength(TURNS + 1);
      for (let i = 0; i <= TURNS; i++) {
        const { reply, vi, hint } = scriptedLine(scene, i);
        expect(reply && vi).toBeTruthy();
        expect(!!hint).toBe(i < TURNS);
      }
    }
  });

  it('keeps ordered dialogue separate from the task and ends on turn five', () => {
    const pairs = [pair, { question: line.reply, answer: 'A large one.' }];
    const prompt = conversationPrompt({ ...input, pairs });
    expect(JSON.parse(prompt.user)).toEqual(pairs.map((p) => ({ Rosie: p.question, learner: p.answer })));
    expect(prompt.system).toContain('A1');
    expect(prompt.system).not.toContain(pair.answer);
    expect(conversationPrompt({ ...input, pairs: Array(TURNS).fill(pair) }).system).toContain('End warmly');
    expect(readReply(line, true).hint).toBe('');
  });

  it('rejects unknown scenes, invalid history, too much text or incomplete feedback', () => {
    for (const bad of [{ level: 'XX' }, { sceneId: 'unknown' }, { pairs: [] }, { pairs: [null] },
      { pairs: Array(TURNS + 1).fill(pair) }, { pairs: [{ ...pair, answer: ' '.repeat(3) }] },
      { pairs: [{ ...pair, answer: 'x'.repeat(401) }] }]) {
      expect(() => conversationPrompt({ ...input, ...bad })).toThrow();
    }
    expect(() => readReply({ ...line, reply: {} }, false)).toThrow();
    expect(() => readReply({ ...line, hint: '' }, false)).toThrow();
  });

  it('only sends the selected conversation payload to the server', async () => {
    const send = mockFetch(line);
    expect(await askRosie(input, null)).toEqual(line);
    const [url, options] = send.mock.calls[0];
    expect(url).toBe('/api/conversation');
    expect(JSON.parse(options.body)).toEqual(input);
    expect(options.headers.Authorization).toBeUndefined();
  });

  it.each(['gemini', 'openai'])('supports an explicitly selected personal %s provider', async (provider) => {
    const send = mockFetch(provider === 'openai' ? chat : { candidates: [{ content: { parts: [{ text: JSON.stringify(line) }] } }] });
    const signal = new AbortController().signal;
    expect(await askRosie(input, { provider, key: 'test-only' }, signal)).toEqual(line);
    const [url, options] = send.mock.calls[0];
    expect(url).toContain(provider === 'openai' ? 'api.openai.com' : 'generativelanguage.googleapis.com');
    expect(options.signal).toBe(signal);
  });

  it('persists only aggregate data and counts microphone time separately', () => {
    const state = defaultState();
    delete state.conversations;
    const before = migrate(state);
    const voice = recordConversation(before, 3.5, '2026-01-01');
    const typed = recordConversation(voice, 0, '2026-01-02');
    expect(rosieTotals(typed.conversations, '2026-01-01', '2026-01-02')).toEqual({ voice: 1, typed: 1 });
    expect(rosieTotals(typed.conversations, '2026-01-02', '2026-01-02')).toEqual({ voice: 0, typed: 1 });
    expect(typed.time.speak).toEqual({ '2026-01-01': 3.5 });
    expect(typed.attempts).toEqual([]);
    expect(typed.profile).toEqual(before.profile);
    expect(before.time.speak).toEqual({});
  });
});

const post = async (body, opts = {}) => {
  const res = { setHeader: vi.fn(), status(code) { this.code = code; return this; }, json(data) { this.data = data; } };
  await handler({ method: 'POST', headers: { 'content-type': 'application/json' }, body, ...opts }, res);
  return res;
};

describe('conversation function', () => {
  it('uses a fixed model and returns only the selected fields', async () => {
    const send = mockFetch(chat);
    const res = await post({ ...input, model: 'ignored' });
    expect(res.code).toBe(200);
    expect(res.data).toEqual(line);
    const request = JSON.parse(send.mock.calls[0][1].body);
    expect(request.model).toMatch(/-free$/);
    expect(request.max_tokens).toBeLessThan(1000);
  });

  it('does not call the model on malformed requests', async () => {
    const send = mockFetch(chat);
    expect((await post(input, { method: 'GET' })).code).toBe(405);
    expect((await post({ ...input, pairs: [] })).code).toBe(400);
    expect((await post(input, { headers: {} })).code).toBe(415);
    expect(send).not.toHaveBeenCalled();
  });

  it('handles throttling or unusable output without leaking provider data', async () => {
    mockFetch({ error: 'internal message' }, 429);
    expect((await post(input)).data).toEqual({ error: 429 });
    mockFetch({});
    expect((await post(input)).data).toEqual({ error: 502 });
  });
});
