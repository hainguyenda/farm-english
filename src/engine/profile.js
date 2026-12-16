// User Learning Profile: tách biệt Farm Level · English Level · Skill Level.
// Mọi thay đổi năng lực đều đi qua applyAttempt() – ghi lại từng lần làm bài để có thể tính lại & truy vết.
import { SKILLS, CORE_SKILLS, OVERALL_WEIGHTS, bandOf, bandStart, subLabel, clamp, CAN_DO_BY_ID, ceilingIndex } from './cefr.js';
import { newSkill, updateSkill, skillStatus } from './skillModel.js';
import { recordTags, TAGS } from './mistakes.js';
import { normText } from './grading.js';
import { todayKey } from '../lib/util.js';

export const ATTEMPT_LIMIT = 2500;

export function defaultProfile() {
  return {
    onboarded: false,
    startChoice: null, // 'beginner' | 'placement' | 'trial'
    english: { band: null, source: 'none', date: null }, // source: none | self | placement | exam
    skills: Object.fromEntries(SKILLS.map((s) => [s, newSkill()])),
    canDo: {}, // id -> { n, sessions:[date], last }
    placement: null, // { date, result }
    micConsent: null, // null = chưa hỏi; true / false
  };
}

export function defaultLearn() {
  return {
    duration: 'standard', // quick | standard | intensive
    mix: { new: 0.5, review: 0.3, weak: 0.2 },
    split: { listening: 10, speaking: 11, reading: 3, writing: 3, vocab: 3 }, // phút / 30 phút
    unitProgress: { A1: 0, A2: 0, B1: 0 },
    plan: null,
    adapt: { offset: 0, sessions: [] },
    itemStats: {},
    lastAdvance: null,
  };
}

// ---------- Farm Level (chỉ từ hoạt động chơi game, không ảnh hưởng English Level) ----------
export function farmLevel(exp = 0) {
  let level = 1;
  let need = 60;
  let rest = Math.max(0, exp);
  while (rest >= need) { rest -= need; level += 1; need = 60 + level * 25; }
  return { level, into: rest, need };
}

// ---------- English Level ----------
/**
 * English Level dựa trên năng lực đã được đánh giá (không dựa trên EXP).
 * - Bậc (band) chỉ đổi qua bài kiểm tra đầu vào / bài thi lên bậc.
 * - Level nhỏ trong bậc (A1.1–A1.10) dịch chuyển theo bằng chứng từ Nghe/Nói/Đọc/Viết.
 */
export function englishLevel(profile) {
  const eng = profile.english || {};
  const statuses = Object.fromEntries(SKILLS.map((s) => [s, skillStatus(profile.skills?.[s], { assessable: s !== 'pronunciation' })]));
  const assessedCore = CORE_SKILLS.filter((s) => statuses[s].assessed);
  let overall = null;
  if (assessedCore.length >= 2) {
    const wsum = assessedCore.reduce((a, s) => a + OVERALL_WEIGHTS[s], 0);
    overall = assessedCore.reduce((a, s) => a + OVERALL_WEIGHTS[s] * statuses[s].index, 0) / wsum;
  }
  if (!eng.band) {
    return { band: null, label: 'Chưa xác định', status: 'none', overall, statuses, note: 'Làm bài kiểm tra đầu vào hoặc chọn “Tôi mới bắt đầu”.' };
  }
  const start = bandStart(eng.band);
  const idx = overall == null ? start : clamp(overall, start, Math.min(start + 9, ceilingIndex('assessment')));
  const readyForExam = overall != null && overall >= start + 9.5 && assessedCore.length >= 3;
  const status = eng.source === 'self' && overall == null ? 'self' : 'estimated';
  const missing = CORE_SKILLS.filter((s) => !statuses[s].assessed).map((s) => s);
  return {
    band: eng.band,
    index: idx,
    label: subLabel(idx),
    status,
    statusVi: status === 'self' ? 'Tự chọn' : 'Ước tính',
    overall,
    statuses,
    readyForExam,
    missing,
    progress: idx - Math.floor(idx),
    note: status === 'self' ? 'Bạn tự chọn bắt đầu từ A1 – cần thêm bài làm để ước tính.' : 'Kết quả ước tính nội bộ, không phải chứng chỉ tiếng Anh chính thức.',
  };
}

export const canDoStatus = (entry) => (!entry ? 'none' : entry.n >= 2 && (entry.sessions?.length || 0) >= 2 ? 'achieved' : 'emerging');

// ---------- Ghi nhận một lần làm bài ----------
const GRAMMAR_TAGS = new Set(Object.entries(TAGS).filter(([, v]) => v.skill === 'grammar').map(([k]) => k));
const MODE_K = { placement: 4, checkpoint: 2.5, lesson: 1.2, weak: 1.2, review: 0.6, practice: 0.5 };

/** Lần làm bài có được tính là "độc lập" (không trợ giúp)? */
export function isIndependent(a) {
  if (a.input === 'self') return false;
  if (a.usedTranscript || a.usedTranslation || a.usedHint || a.segmented || a.slow) return false;
  if ((a.replays || 0) > 1) return false;
  if ((a.tries || 1) > 1) return false;
  if (a.skill === 'speaking' && a.input !== 'voice') return false;
  return true;
}

function evidenceWeight(a, stats) {
  if (a.noSkill || a.input === 'self') return 0;
  if (a.skill === 'speaking' && a.input !== 'voice') return 0; // gõ phím không phải bằng chứng NÓI
  let w = a.independent ? 1 : 0.35;
  if (a.type === 'listen_repeat') w *= 0.5; // lặp lại ít thông tin hơn tự nói
  if ((stats?.seen || 0) >= 2) w *= 0.4; // đã gặp nhiều lần -> có thể chỉ nhớ đáp án
  return w;
}

function detectProduced(cards, text) {
  const said = ` ${normText(text)} `;
  if (said.trim().length < 3) return [];
  const hits = [];
  for (const c of Object.values(cards || {})) {
    const toks = normText(c.en).split(' ').filter(Boolean);
    if (!toks.length) continue;
    const key = toks.length >= 4 ? toks.slice(0, 3).join(' ') : toks.join(' ');
    if (said.includes(` ${key} `)) hits.push(c.id);
  }
  return hits;
}

/**
 * Áp dụng một attempt vào state (thuần, trả state mới).
 * attempt: { itemId, unitId, skill, type, difficulty, mode, score, correct, tries, replays, rate, slow, segmented,
 *            usedTranscript, usedTranslation, usedHint, input, latencyMs, durationMs, audioSec, speakSec, tags, issues, response, canDoId }
 */
export function applyAttempt(state, raw, now = Date.now()) {
  const date = raw.date || todayKey(new Date(now));
  const a = { t: now, date, tries: 1, replays: 0, rate: 1, ...raw };
  a.independent = raw.independent ?? isIndependent(a);
  a.firstTry = a.correct && (a.tries || 1) === 1;
  if (a.response && a.response.length > 140) a.response = a.response.slice(0, 140);

  const learn = state.learn;
  const prevStats = learn.itemStats[a.itemId];
  const weight = evidenceWeight(a, prevStats);
  const k = MODE_K[a.mode] ?? 1;

  // 1) kỹ năng
  let skills = { ...state.profile.skills };
  const ev = { difficulty: a.difficulty, score: a.score, weight, k, date, independent: a.independent };
  if (weight > 0 && skills[a.skill]) skills[a.skill] = updateSkill(skills[a.skill], ev);
  const gTags = (a.tags || []).filter((t) => GRAMMAR_TAGS.has(t));
  if (weight > 0 && a.skill !== 'grammar' && gTags.length && ['writing', 'speaking'].includes(a.skill)) {
    skills.grammar = updateSkill(skills.grammar, { ...ev, weight: weight * 0.5 });
  }

  // 2) can-do: chỉ ghi nhận từ checkpoint / bài thi độc lập
  let canDo = state.profile.canDo;
  if ((a.mode === 'checkpoint' || a.mode === 'placement') && a.independent && a.score >= 0.8 && a.canDoId && CAN_DO_BY_ID[a.canDoId]) {
    const cur = canDo[a.canDoId] || { n: 0, sessions: [], last: null };
    canDo = { ...canDo, [a.canDoId]: { n: cur.n + 1, sessions: cur.sessions.includes(date) ? cur.sessions : [...cur.sessions, date].slice(-10), last: date } };
  }

  // 3) thống kê bài (tránh lặp lại nguyên văn)
  const st = prevStats || { seen: 0, ok: 0, firstOk: null, last: null, lastScore: null };
  const itemStats = { ...learn.itemStats, [a.itemId]: { seen: st.seen + 1, ok: st.ok + (a.correct ? 1 : 0), firstOk: st.firstOk ?? a.correct, last: date, lastScore: a.score, lastOk: a.correct } };

  // 4) Mistake Bank
  const example = a.issues?.[0] ? { wrong: a.issues[0].said, right: a.issues[0].right, date } : a.wrongText ? { wrong: a.wrongText, right: a.rightText, date } : null;
  // sai ở lần đầu vẫn tính là một lỗi, dù sau đó sửa đúng
  const mistakes = recordTags(state.mistakes, { tags: a.tags || [], correct: a.firstTry, date, example });

  // 5) cụm từ được dùng chủ động trong câu nói / câu viết tự do
  let srs = state.srs;
  if (a.correct && a.response && ['quick_response'].includes(a.type) && a.input !== 'self') {
    const hits = detectProduced(srs.cards, a.response);
    if (hits.length) {
      const cards = { ...srs.cards };
      hits.forEach((id) => { cards[id] = { ...cards[id], produced: (cards[id].produced || 0) + 1 }; });
      srs = { ...srs, cards };
    }
  }

  // 6) thời gian nghe / nói thực tế
  const time = { listen: { ...state.time.listen }, speak: { ...state.time.speak } };
  if (a.audioSec) time.listen[date] = +((time.listen[date] || 0) + a.audioSec).toFixed(1);
  if (a.speakSec) time.speak[date] = +((time.speak[date] || 0) + a.speakSec).toFixed(1);

  const attempts = [...state.attempts, { ...a, w: +weight.toFixed(2) }];
  return {
    ...state,
    profile: { ...state.profile, skills, canDo },
    learn: { ...learn, itemStats },
    mistakes,
    srs,
    time,
    attempts: attempts.length > ATTEMPT_LIMIT ? attempts.slice(-ATTEMPT_LIMIT) : attempts,
  };
}

export { bandOf };
