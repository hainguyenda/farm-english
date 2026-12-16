// Chuyển 7 bài B1 của bản v0.2 (data/lessons.js + step2.js) sang schema mới,
// để tái sử dụng làm lộ trình B1 và giữ nguyên nội dung người học đã quen.
import { LESSONS, VOCAB } from '../data/lessons.js';
import { READING, WRITING } from '../data/step2.js';
import { makeUnit } from './schema.js';

export const B1_UNITS = LESSONS.map((l, i) => {
  const vocab = VOCAB[i] || [];
  const listening = l.listening.map((x, k) => ['listen_choose', `l${k + 1}`, { d: 21 + k, tags: [k === 1 ? 'detail' : 'gist'], lines: x.lines.map((ln) => [ln.s, ln.t]), q: x.q, o: x.options, a: x.answer, vi: x.vi }]);
  const reflex = l.reflex.map((x, k) => ['quick_response', `q${k + 1}`, { d: 22 + k, audioText: x.q, vi: x.vi, frame: x.frame, samples: [x.sample], minWords: 4, rubric: { type: 'open-length', note: 'Câu trả lời mở: đạt khi trả lời bằng tiếng Anh ≥ 4 từ; không chấm phát âm.' } }]);
  const others = vocab.filter((_, k) => k > 1).map((v) => v.vi);
  return makeUnit({
    id: `b1-u${i + 1}`, band: 'B1', day: 21 + i,
    theme: l.topic, themeVi: l.topicVi,
    objectiveVi: `Giao tiếp tự nhiên về “${l.topicVi}” ở mức B1: nghe hiểu hội thoại công sở / đời sống và phản hồi bằng câu đầy đủ.`,
    canDo: { listening: 'B1-L1', speaking: 'B1-S2', reading: 'B1-R1', writing: 'B1-W2', vocabulary: 'B1-V1', grammar: 'B1-G1' },
    phrases: vocab.map((v) => [v.w, v.vi, v.ex, v.exVi]),
    shadowing: l.shadowing.map((s) => [s.t, s.vi]),
    diary: WRITING[i],
    items: [
      ...listening.slice(0, 3),
      ...l.shadowing.map((x, k) => ['listen_repeat', `s${k + 1}`, { d: 21 + k, audioText: x.t, vi: x.vi }]),
      ...reflex.slice(0, 2),
      ['read_choose', 'r1', { d: 23, title: READING[i].title, passage: READING[i].text, gloss: READING[i].gloss, qs: READING[i].questions.map((q) => ({ q: q.q, o: q.options, a: q.answer })) }],
      ...vocab.slice(0, 2).map((v, k) => ['vocab_choose', `v${k + 1}`, { d: 22, prompt: `“${v.w}” nghĩa là?`, o: [v.vi, ...others.slice(0, 2)], a: 0, tags: ['vocab-meaning'] }]),
    ],
    // bài cuối của mỗi phần được giữ riêng làm checkpoint (không xuất hiện trong luyện tập)
    checkpoint: [listening[3], reflex[2]].filter(Boolean).map(([t, id, raw]) => [t, id, raw]),
  });
});
