// Mô hình năng lực từng kỹ năng (kiểu Elo/Rasch đơn giản trên thang 0..59).
// - theta: năng lực ước tính (cùng thang với độ khó bài, A1.1 = 0 … C2.10 = 59)
// - n: tổng trọng số bằng chứng; indep: số lần làm độc lập; sessions: các ngày có bằng chứng
// - passedByBand: số bài độc lập ĐẠT theo bậc – dùng để chặn nhãn cao khi chưa có bằng chứng.
import { BANDS, bandOf, bandStart, ceilingIndex, clamp, MAX_INDEX, subLabel } from './cefr.js';

export const SCALE = 2.5; // độ dốc đường cong logistic

export const expected = (theta, difficulty) => 1 / (1 + Math.exp(-(theta - difficulty) / SCALE));

export function newSkill(theta = null, source = 'none') {
  return { theta, source, n: 0, indep: 0, sessions: [], passedByBand: {}, history: [], updated: null };
}

/**
 * Cập nhật kỹ năng bằng một bằng chứng.
 * @param {object} sk  trạng thái kỹ năng
 * @param {{difficulty:number, score:number, weight:number, k:number, date:string, independent:boolean}} ev
 */
export function updateSkill(sk, ev) {
  const s = { ...sk, sessions: [...(sk.sessions || [])], passedByBand: { ...(sk.passedByBand || {}) }, history: [...(sk.history || [])] };
  const w = Math.max(0, ev.weight);
  if (w <= 0) return s;
  const theta0 = s.theta == null ? ev.difficulty : s.theta;
  const p = expected(theta0, ev.difficulty);
  // K giảm dần khi có nhiều bằng chứng để ước tính ổn định
  const k = ev.k / (1 + s.n / 40);
  s.theta = clamp(theta0 + k * w * (ev.score - p), 0, MAX_INDEX);
  s.n = +(s.n + w).toFixed(3);
  if (ev.independent) s.indep += 1;
  if (!s.sessions.includes(ev.date)) s.sessions = [...s.sessions, ev.date].slice(-60);
  if (ev.independent && ev.score >= 0.8) {
    const b = bandOf(ev.difficulty);
    s.passedByBand[b] = (s.passedByBand[b] || 0) + 1;
  }
  // lịch sử theo ngày (giá trị cuối ngày) – phục vụ biểu đồ
  const last = s.history[s.history.length - 1];
  if (last && last.d === ev.date) last.t = +s.theta.toFixed(2);
  else s.history.push({ d: ev.date, t: +s.theta.toFixed(2) });
  if (s.history.length > 120) s.history = s.history.slice(-120);
  s.updated = ev.date;
  if (s.source === 'none' || s.source === 'self') s.source = 'evidence';
  return s;
}

// Bậc cao nhất có đủ bằng chứng (≥ 2 bài độc lập đạt ở bậc đó). Bậc liền trên được phép "+".
function evidenceCap(sk) {
  let cap = -1;
  BANDS.forEach((b, i) => { if ((sk.passedByBand?.[b] || 0) >= 2) cap = i; });
  return cap;
}

export function confidenceOf(sk) {
  if (!sk || sk.theta == null || sk.n < 3) return 'none';
  const sessions = sk.sessions?.length || 0;
  if (sk.n >= 25 && sessions >= 4) return 'high';
  if (sk.n >= 8 && sessions >= 2) return 'medium';
  return 'low';
}
export const CONFIDENCE_VI = { none: 'Chưa đủ dữ liệu', low: 'Thấp', medium: 'Trung bình', high: 'Cao' };

/**
 * Trạng thái hiển thị của một kỹ năng.
 * Nhãn bị chặn bởi (1) trần nội dung của app, (2) bằng chứng thực tế theo bậc.
 */
export function skillStatus(sk, { assessable = true } = {}) {
  if (!assessable) return { assessed: false, label: 'Chưa đánh giá', confidence: 'none', index: null };
  const confidence = confidenceOf(sk);
  if (!sk || sk.theta == null) return { assessed: false, label: 'Chưa đánh giá', confidence, index: null };
  if (confidence === 'none') return { assessed: false, label: 'Chưa đủ dữ liệu', confidence, index: sk.theta };
  let idx = sk.theta;
  let plus = false;
  const capBand = evidenceCap(sk);
  // không gắn nhãn cao hơn bậc có bằng chứng + 1 bậc kế tiếp ở mức thấp nhất
  const evMax = capBand >= 0 ? bandStart(BANDS[capBand]) + 9 : 9;
  const hardMax = Math.min(evMax, ceilingIndex('assessment'));
  if (idx > hardMax) { idx = hardMax; plus = true; }
  return {
    assessed: true,
    index: idx,
    band: bandOf(idx),
    label: subLabel(idx) + (plus ? '+' : ''),
    bandLabel: bandOf(idx) + (plus ? '+' : ''),
    plus,
    confidence,
    progress: idx - Math.floor(idx), // tiến độ tới level nhỏ kế tiếp
  };
}
