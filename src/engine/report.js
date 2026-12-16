// Daily Report & Personal Coach – mọi nhận xét đều sinh từ dữ liệu làm bài thật của hôm nay.
import { tagStats, firstTryRate } from './analytics.js';
import { tagVi, topWeaknesses } from './mistakes.js';
import { CAN_DO_BY_ID } from './cefr.js';
import { EXERCISE_TYPES } from '../content/schema.js';
import { UNIT_BY_ID } from '../content/index.js';

const pct = (x) => `${Math.round(x * 100)}%`;
const fmtMin = (sec) => (sec >= 60 ? `${Math.round(sec / 60)} phút` : `${Math.round(sec)} giây`);

/** @param {any} state @param {string} date @param {{ nextUnitId?: string }} [opts] */
export function buildDailyReport(state, date, { nextUnitId } = {}) {
  const today = state.attempts.filter((a) => a.date === date && a.mode !== 'placement');
  if (!today.length) return { date, empty: true };
  const plan = state.learn.plan?.date === date ? state.learn.plan : null;
  const unit = plan ? UNIT_BY_ID[plan.unitId] : null;

  // Hôm nay học được gì
  const learned = [];
  if (unit) learned.push(unit.objectiveVi);
  const newCards = Object.values(state.srs.cards).filter((c) => c.added && new Date(c.added).toDateString() === new Date(date + 'T12:00:00').toDateString());
  if (newCards.length) learned.push(`${newCards.length} cụm từ mới: ${newCards.slice(0, 4).map((c) => `“${c.en}”`).join(', ')}${newCards.length > 4 ? '…' : ''}`);

  // Làm tốt / cần cải thiện – theo nhãn và theo dạng bài (cần ≥ 2 lần làm)
  const tags = tagStats(today);
  const good = [];
  const improve = [];
  Object.entries(tags).forEach(([t, s]) => {
    if (s.n >= 2 && s.ok / s.n >= 0.8) good.push(`${tagVi(t)}: ${s.ok}/${s.n} đúng`);
    else if (s.n >= 1 && s.ok / s.n < 0.6) improve.push(`${tagVi(t)}: ${s.ok}/${s.n} đúng`);
  });
  const byType = {};
  today.forEach((a) => { byType[a.type] = byType[a.type] || { n: 0, ok: 0 }; byType[a.type].n += 1; if (a.correct) byType[a.type].ok += 1; });
  Object.entries(byType).forEach(([t, s]) => {
    const name = EXERCISE_TYPES[t]?.vi || t;
    if (s.n >= 2 && s.ok / s.n >= 0.8 && good.length < 5) good.push(`Dạng “${name}”: ${s.ok}/${s.n}`);
  });

  // Làm được độc lập (checkpoint, không trợ giúp)
  const cp = today.filter((a) => a.mode === 'checkpoint');
  const independent = [];
  const canDoIds = [...new Set(cp.filter((a) => a.independent && a.score >= 0.8 && a.canDoId).map((a) => a.canDoId))];
  canDoIds.forEach((id) => CAN_DO_BY_ID[id] && independent.push(CAN_DO_BY_ID[id].vi));
  const listenFirst = firstTryRate(today, { from: date, to: date, skill: 'listening' });

  // Đề xuất ngày mai
  const weak = topWeaknesses(state.mistakes, 2);
  const next = nextUnitId ? UNIT_BY_ID[nextUnitId] : null;
  const tomorrow = [];
  if (next) tomorrow.push(`Chủ đề mới: ${next.themeVi}.`);
  if (weak.length) tomorrow.push(`Luyện thêm: ${weak.map((w) => w.vi.toLowerCase()).join(' và ')}.`);
  if (!tomorrow.length) tomorrow.push('Tiếp tục lộ trình và ôn các cụm từ đến hạn.');

  const listenSec = state.time.listen[date] || 0;
  const speakSec = state.time.speak[date] || 0;
  const cpScore = cp.length ? cp.reduce((a, x) => a + x.score, 0) / cp.length : null;

  // Lời nhận xét ngắn của "huấn luyện viên"
  const coach = [];
  if (good.length) coach.push(`Hôm nay bạn làm tốt ở ${good[0].split(':')[0].toLowerCase()}.`);
  if (improve.length) coach.push(`Bạn vẫn gặp khó với ${improve[0].split(':')[0].toLowerCase()}.`);
  if (independent.length) coach.push(`Bạn đã tự làm được: ${independent[0].charAt(0).toLowerCase() + independent[0].slice(1)}`);
  if (next) coach.push(`Ngày mai chúng ta sẽ học “${next.themeVi}”${weak.length ? ` và luyện thêm ${weak[0].vi.toLowerCase()}` : ''}.`);

  return {
    date,
    empty: false,
    learned, good: good.slice(0, 5), improve: improve.slice(0, 4), independent, tomorrow, coach,
    stats: {
      items: today.length,
      listen: fmtMin(listenSec),
      speak: speakSec ? fmtMin(speakSec) : 'Chưa có (cần micro)',
      listenFirst: listenFirst.n >= 3 ? `${pct(listenFirst.rate)} (${listenFirst.n} bài độc lập)` : 'Chưa đủ dữ liệu',
      checkpoint: cpScore == null ? 'Chưa làm' : pct(cpScore),
    },
  };
}
