// Explicit integration check for a linked Vercel environment. Uses only synthetic dialogue.
import handler from '../api/conversation.js';
import { SCENES } from '../src/content/conversations.js';

const pairs = [];
let question = SCENES[0].lines[0][0];
for (const answer of ['I would like an iced coffee, please.', 'A large one. Do you remember my drink?']) {
  pairs.push({ question, answer });
  const res = {
    setHeader() {},
    status(code) { this.code = code; return this; },
    json(data) { this.data = data; },
  };
  await handler({
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: { sceneId: 'cafe', level: 'A1', pairs },
  }, res);
  console.log('Rosie test', pairs.length, res.code, res.data.reply, res.data.tip);
  if (res.code !== 200) {
    process.exitCode = 1;
    break;
  }
  question = res.data.reply;
}
