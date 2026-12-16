import { getVercelOidcToken } from '@vercel/oidc';
import { conversationPrompt, readReply, replySchema } from '../src/lib/conversation.js';
import { TURNS } from '../src/content/conversations.js';

// Limit bursts in one running function instance. Only the free model is allowed.
// Do not forward client model choices, arbitrary messages or provider errors.
const MODEL = 'nvidia/nemotron-3.5-lightning-free';
const hits = new Map();
let windowStart = 0;
let total = 0;
function withinLimits(ip) {
  if (Date.now() - windowStart >= 60_000) {
    windowStart = Date.now();
    hits.clear();
    total = 0;
  }
  const n = hits.get(ip) || 0;
  if (n >= 15 || total >= 120) return false;
  hits.set(ip, n + 1);
  total++;
  return true;
}

const schema = replySchema();

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status) => res.status(status).json({ error: status });
  if (req.method !== 'POST') return fail(405);
  if (!req.headers['content-type']?.startsWith('application/json')) return fail(415);
  if (req.headers.origin && req.headers.origin !== 'https://' + req.headers.host
    && process.env.VERCEL_ENV !== 'development') return fail(403);
  if (Number(req.headers['content-length']) > 20000) return fail(413);
  let prompt;
  try { prompt = conversationPrompt(req.body); } catch { return fail(400); }
  if (!withinLimits(req.headers['x-real-ip'] || 'local')) return fail(429);

  try {
    const token = await getVercelOidcToken();
    const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
      method: 'POST', signal: AbortSignal.timeout(20000),
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({
        model: MODEL, max_tokens: 550, reasoning_effort: 'none',
        messages: [{ role: 'system', content: prompt.system }, { role: 'user', content: prompt.user }],
        response_format: { type: 'json_schema', json_schema: { name: 'rosie', strict: true, schema } },
      }),
    });
    if (r.status === 403) {
      const issue = await r.json().catch(() => null);
      if (issue?.error?.type === 'customer_verification_required') return fail(403);
    }
    if (!r.ok) return fail(r.status === 429 ? 429 : 503);
    const result = await r.json();
    const data = JSON.parse(result.choices[0].message.content);
    return res.status(200).json(readReply(data, req.body.pairs.length === TURNS));
  } catch {
    return fail(502);
  }
}
