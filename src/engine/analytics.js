// Progress Analytics – chỉ tính từ attempts thật. Không đủ dữ liệu -> trả enough:false để UI hiện "Chưa đủ dữ liệu".
import { addDays, todayKey } from '../lib/util.js';
import { isDue } from './srs.js';

export const MIN_N = 5;
const inRange = (d, from, to) => d >= from && d <= to;

/** Bậc làm bài nhiều nhất trong khoảng – để chỉ so sánh các bài có độ khó tương đương. */
export function dominantBand(attempts, { from, to, skill }) {
  const count = {};
  attempts.filter((a) => inRange(a.date, from, to) && (!skill || a.skill === skill) && a.mode !== 'placement')
    .forEach((a) => { const b = bandKey(a.difficulty); count[b] = (count[b] || 0) + 1; });
  return Object.entries(count).sort((x, y) => y[1] - x[1])[0]?.[0] || null;
}
const bandKey = (d) => ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'][Math.min(5, Math.floor(d / 10))];

/** Tỷ lệ đúng ngay lần đầu, tách độc lập / có trợ giúp. */
/** @param {any[]} attempts @param {{ from?: string, to?: string, skill?: string, band?: string }} q */
export function firstTryRate(attempts, { from, to, skill, band }) {
  const xs = attempts.filter((a) => inRange(a.date, from, to) && a.mode !== 'placement' && (!skill || a.skill === skill) && (!band || bandKey(a.difficulty) === band));
  const indep = xs.filter((a) => a.independent);
  const assisted = xs.filter((a) => !a.independent);
  const rate = (arr) => (arr.length ? arr.filter((a) => a.firstTry).length / arr.length : null);
  return { n: indep.length, rate: rate(indep), assistedN: assisted.length, assistedRate: rate(assisted), enough: indep.length >= MIN_N };
}

export function dailySeries(attempts, { days, now = Date.now(), skill = 'listening' }) {
  const to = todayKey(new Date(now));
  const from = addDays(to, -(days - 1));
  const band = dominantBand(attempts, { from, to, skill });
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i);
    const r = firstTryRate(attempts, { from: d, to: d, skill, band });
    out.push({ date: d, n: r.n, rate: r.n >= 2 ? r.rate : null });
  }
  return { band, points: out, enough: out.filter((p) => p.rate != null).length >= 3 };
}

/** So sánh tuần này / tuần trước (cùng bậc độ khó). */
export function weekCompare(attempts, { now = Date.now(), skill = 'listening' }) {
  const to = todayKey(new Date(now));
  const thisFrom = addDays(to, -6);
  const lastTo = addDays(to, -7);
  const lastFrom = addDays(to, -13);
  const band = dominantBand(attempts, { from: lastFrom, to, skill });
  const cur = firstTryRate(attempts, { from: thisFrom, to, skill, band });
  const prev = firstTryRate(attempts, { from: lastFrom, to: lastTo, skill, band });
  return { band, cur, prev, enough: cur.enough && prev.enough };
}

export function timeTotals(time, { from, to }) {
  const sum = (obj) => Object.entries(obj || {}).filter(([d]) => inRange(d, from, to)).reduce((a, [, v]) => a + v, 0);
  return { listenSec: sum(time.listen), speakSec: sum(time.speak) };
}

/** Phản xạ hội thoại (1 lượt) bằng giọng nói. */
export function conversationStats(attempts, { from, to }) {
  const xs = attempts.filter((a) => inRange(a.date, from, to) && a.type === 'quick_response' && a.input === 'voice');
  return { n: xs.length, achieved: xs.filter((a) => a.correct).length, rate: xs.length ? xs.filter((a) => a.correct).length / xs.length : null, enough: xs.length >= 3 };
}

export function vocabStats(cards, now = Date.now()) {
  const list = Object.values(cards || {});
  return {
    total: list.length,
    active: list.filter((c) => (c.produced || 0) >= 1).length,
    due: list.filter((c) => isDue(c, now)).length,
    longTerm: list.filter((c) => c.state === 'review' && c.S >= 21).length,
  };
}

/** Thống kê theo nhãn (tag) cho báo cáo. */
export function tagStats(attempts) {
  const m = {};
  for (const a of attempts) for (const t of a.tags || []) {
    m[t] = m[t] || { n: 0, ok: 0 };
    m[t].n += 1;
    if (a.correct) m[t].ok += 1;
  }
  return m;
}

// Hội thoại tự do chỉ tính số lượt và thời gian, không thêm điểm vào bài kiểm tra.
export function recordConversation(state, seconds, date = todayKey()) {
  const voice = seconds > 0;
  const day = state.conversations[date] || { voice: 0, typed: 0 };
  const input = voice ? 'voice' : 'typed';
  const conversations = { ...state.conversations, [date]: { ...day, [input]: day[input] + 1 } };
  if (!voice) return { ...state, conversations };
  const speak = { ...state.time.speak };
  speak[date] = +((speak[date] || 0) + seconds).toFixed(1);
  return { ...state, conversations, time: { ...state.time, speak } };
}

export function conversationTotals(conversations, from, to) {
  const totals = { voice: 0, typed: 0 };
  for (const [date, day] of Object.entries(conversations)) {
    if (inRange(date, from, to)) {
      totals.voice += day.voice;
      totals.typed += day.typed;
    }
  }
  return totals;
}
