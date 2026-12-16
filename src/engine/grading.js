// Chấm bài tự động, minh bạch, KHÔNG giả lập điểm phát âm.
// - Bài chọn đáp án / điền từ / sắp xếp câu: so khớp acceptedAnswers.
// - Nghe chép (dictation): so khớp từng từ.
// - Nói (quick response): chỉ đánh giá NỘI DUNG từ transcript của máy (đúng trọng tâm câu hỏi,
//   độ dài, một số lỗi ngữ pháp phổ biến). Không chấm phát âm.
// - Nói lặp lại (listen & repeat): "máy nhận ra x/y từ" – mức khớp nội dung, không phải điểm phát âm.
import { tokens, compareSpeech } from '../lib/score.js';

export const normText = (s) => tokens(String(s || '')).join(' ');
const VI_CHARS = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
export const looksEnglish = (t) => /[a-z]/i.test(t) && !VI_CHARS.test(t);

const itemTags = (item) => item.tags || [];

export function gradeChoice(item, picked) {
  const correct = picked === item.answer;
  const extra = !correct && item.optionTags?.[picked] ? [item.optionTags[picked]] : [];
  return { correct, score: correct ? 1 : 0, tags: [...itemTags(item), ...extra] };
}

export function gradeTextAnswer(item, text) {
  const said = normText(text);
  const ok = (item.acceptedAnswers || []).some((a) => normText(a) === said);
  return { correct: ok, score: ok ? 1 : 0, tags: itemTags(item) };
}

export function gradeDictation(item, text) {
  const cmp = compareSpeech(item.transcript, text);
  const correct = cmp.score >= 0.9;
  return { correct, score: +cmp.score.toFixed(2), words: cmp.words, tags: ['dictation', ...itemTags(item)] };
}

export function gradeRepeat(item, text) {
  const cmp = compareSpeech(item.transcript, text);
  return { correct: cmp.score >= 0.75, score: +cmp.score.toFixed(2), words: cmp.words, tags: itemTags(item) };
}

export function gradeReading(item, answers) {
  const qs = item.questions || [];
  const right = qs.filter((q, i) => answers[i] === q.answer).length;
  const wrongTags = qs.flatMap((q, i) => (answers[i] === q.answer ? [] : [q.tag || 'reading-detail']));
  return { correct: right === qs.length, score: qs.length ? right / qs.length : 0, tags: wrongTags.length ? wrongTags : itemTags(item), perQuestion: qs.map((q, i) => answers[i] === q.answer) };
}

// ---------- Lỗi phổ biến của người Việt (rule-based, chỉ báo khi chắc chắn) ----------
const PAST = { go: 'went', eat: 'ate', buy: 'bought', have: 'had', see: 'saw', drink: 'drank', get: 'got', make: 'made', take: 'took', watch: 'watched', play: 'played', visit: 'visited', meet: 'met', come: 'came', do: 'did', work: 'worked', stay: 'stayed', cook: 'cooked', walk: 'walked', sleep: 'slept' };
const THIRD = { like: 'likes', want: 'wants', go: 'goes', have: 'has', drink: 'drinks', eat: 'eats', work: 'works', live: 'lives', need: 'needs', get: 'gets', take: 'takes', watch: 'watches', play: 'plays', study: 'studies', cook: 'cooks', walk: 'walks' };
const JOBS = 'teacher|student|doctor|nurse|engineer|farmer|driver|cook|worker|designer|developer|accountant|manager|waiter|singer';

const fixCase = (src, repl) => (src[0] === src[0].toUpperCase() ? repl[0].toUpperCase() + repl.slice(1) : repl);

export const COMMON_CHECKS = [
  {
    tag: 'be-verb', re: /\bi (is|are)\b/i, fix: (m) => fixCase(m[0], 'I am'),
    why: 'Với “I” luôn dùng “am”: I am / I’m.',
  },
  {
    tag: 'be-verb', re: /\b(he|she|it) (are|am)\b/i, fix: (m) => fixCase(m[0], `${m[1]} is`),
    why: 'He / she / it đi với “is”.',
  },
  {
    tag: 'be-verb', re: /\b(you|we|they) (is|am)\b/i, fix: (m) => fixCase(m[0], `${m[1]} are`),
    why: 'You / we / they đi với “are”.',
  },
  {
    tag: 'be-verb', re: /\bi(?:'m| am) agree\b/i, fix: () => 'I agree',
    why: '“Agree” là động từ, không dùng thêm “am”: I agree.',
  },
  {
    tag: 'third-person-s', re: new RegExp(`\\b(he|she|my (?:mother|father|mom|dad|brother|sister|friend|boss))\\s+(${Object.keys(THIRD).join('|')})\\b`, 'i'),
    fix: (m) => `${m[1]} ${THIRD[m[2].toLowerCase()]}`,
    why: 'Ở hiện tại đơn, chủ ngữ he / she / một người → động từ thêm -s/-es (go → goes, have → has).',
  },
  {
    tag: 'past-simple', re: new RegExp(`\\b(i|we|they|he|she)\\s+(${Object.keys(PAST).join('|')})\\b`, 'i'),
    when: (t) => /\b(yesterday|last (night|week|weekend|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|ago)\b/i.test(t),
    fix: (m) => `${m[1]} ${PAST[m[2].toLowerCase()]}`,
    why: 'Có mốc thời gian quá khứ (yesterday / last… / ago) nên dùng quá khứ đơn (go → went, have → had).',
  },
  {
    tag: 'article', re: new RegExp(`\\b(i am|i'm|he is|he's|she is|she's)\\s+(${JOBS})\\b`, 'i'),
    fix: (m) => `${m[1]} ${/^[aeiou]/i.test(m[2]) ? 'an' : 'a'} ${m[2]}`,
    why: 'Nói nghề nghiệp (số ít) cần “a / an”: I’m a teacher.',
  },
];

/** Tìm tối đa `limit` lỗi quan trọng trong câu. Trả [{tag, said, right, why, corrected}] */
export function findIssues(text, extraChecks = [], limit = 3) {
  const t = String(text || '').replace(/[’‘]/g, "'");
  const out = [];
  for (const c of [...extraChecks, ...COMMON_CHECKS]) {
    if (out.length >= limit) break;
    if (c.when && !c.when(t)) continue;
    const m = c.re.exec(t);
    if (!m) continue;
    if (out.some((o) => o.tag === c.tag)) continue;
    const right = c.fix ? c.fix(m) : c.right;
    out.push({ tag: c.tag, said: m[0], right, why: c.why, corrected: right ? t.replace(m[0], right) : null });
  }
  return out;
}

/**
 * Quick Response: chấp nhận nhiều câu trả lời hợp lý (item.accept là các RegExp, khớp 1 là đạt).
 * Không yêu cầu đúng một đáp án cố định.
 */
export function gradeQuickResponse(item, text) {
  const t = String(text || '').trim();
  const words = tokens(t);
  const minWords = item.minWords ?? 2;
  if (!looksEnglish(t)) return { correct: false, score: 0, achieved: false, reason: 'not-english', issues: [], tags: ['task-incomplete'] };
  if (words.length < minWords) return { correct: false, score: 0.2, achieved: false, reason: 'too-short', issues: [], tags: ['too-short'] };
  const accept = item.accept || [];
  const all = item.acceptAll || [];
  const achieved = (accept.length === 0 || accept.some((re) => re.test(t))) && all.every((re) => re.test(t));
  const issues = findIssues(t, item.checks || []);
  const score = achieved ? (issues.length ? 0.8 : 1) : 0.35;
  return {
    correct: achieved,
    score,
    achieved,
    reason: achieved ? 'ok' : 'off-task',
    issues,
    tags: achieved ? [...itemTags(item), ...issues.map((i) => i.tag)] : ['task-incomplete', ...issues.map((i) => i.tag)],
  };
}

/** Chấm theo loại bài. response tùy loại. */
export function gradeItem(item, response) {
  switch (item.exerciseType) {
    case 'listen_choose':
    case 'vocab_choose':
    case 'grammar_choose':
      return gradeChoice(item, response);
    case 'fill_blank':
    case 'complete_sentence':
    case 'build_sentence':
      return gradeTextAnswer(item, response);
    case 'dictation':
      return gradeDictation(item, response);
    case 'listen_repeat':
      return gradeRepeat(item, response);
    case 'quick_response':
      return gradeQuickResponse(item, response);
    case 'read_choose':
      return gradeReading(item, response);
    default:
      throw new Error(`Không biết chấm loại bài ${item.exerciseType}`);
  }
}
