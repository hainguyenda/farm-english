// Daily Learning Engine: tạo kế hoạch học mỗi ngày theo trình độ, lịch sử và điểm yếu.
// Kế hoạch được lưu lại (theo ngày) để thoát app rồi quay lại vẫn học tiếp đúng chỗ.
import { UNITS_BY_BAND, TRACKS, trackFor, getItem, practiceItems, PHRASES } from '../content/index.js';
import { EXERCISE_TYPES } from '../content/schema.js';
import { dueCards } from './srs.js';
import { topWeaknesses, TAGS } from './mistakes.js';
import { CORE_SKILLS } from './cefr.js';
import { todayKey, uid, dayDiff } from '../lib/util.js';

export const DURATIONS = { quick: 10, standard: 30, intensive: 60 };
export const DURATION_VI = { quick: 'Nhanh · 10 phút', standard: 'Tiêu chuẩn · 30 phút', intensive: 'Chuyên sâu · 60 phút' };
export const BLOCKS = [
  { key: 'listening', vi: 'Nghe', icon: '💧', place: 'Giếng nước', skills: ['listening'] },
  { key: 'speaking', vi: 'Nói', icon: '🗣️', place: 'Ruộng & Quán Rosie', skills: ['speaking'] },
  { key: 'reading', vi: 'Đọc', icon: '📰', place: 'Bảng tin', skills: ['reading'] },
  { key: 'writing', vi: 'Viết', icon: '📔', place: 'Nhật ký', skills: ['writing'] },
  { key: 'vocab', vi: 'Từ & Ngữ pháp', icon: '🌱', place: 'Shop hạt giống', skills: ['vocabulary', 'grammar'] },
];
export const KIND_VI = { new: 'Mới', review: 'Ôn tập', weak: 'Khắc phục', learn: 'Cụm từ mới', card: 'Ôn thẻ', stretch: 'Thử thách' };
const CARD_SEC = 20;
const LEARN_SEC = 20;

export const currentTrack = (state) => trackFor(state.profile.english.band || 'A1');

export function currentUnit(state) {
  const track = currentTrack(state);
  const units = UNITS_BY_BAND[track];
  const idx = state.learn.unitProgress[track] || 0;
  return { unit: units[idx % units.length], idx, cycle: Math.floor(idx / units.length), track, units };
}

const median = (arr) => { const s = [...arr].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };

/** Điều chỉnh phân bổ thời gian: dồn thêm cho kỹ năng Nghe/Nói yếu hơn, giữ ~70% cho Nghe + Nói. */
export function adjustSplit(split, skills) {
  const s = { ...split };
  const L = skills.listening?.theta, S = skills.speaking?.theta;
  if (L != null && S != null && Math.abs(L - S) >= 2) {
    const weak = L < S ? 'listening' : 'speaking';
    const strong = weak === 'listening' ? 'speaking' : 'listening';
    s[weak] += 1.5; s[strong] -= 1.5;
  }
  return s;
}

/** Quy tắc thích ứng: >85% liên tục -> tăng độ khó; 65–85% giữ; <65% giảm. Cần ≥3 buổi, mỗi buổi ≥4 bài mới. */
export function nextOffset(adapt) {
  const recent = (adapt.sessions || []).filter((s) => s.n >= 4).slice(-3);
  if (recent.length < 3) return adapt.offset || 0;
  const avg = recent.reduce((a, s) => a + s.acc, 0) / recent.length;
  if (avg > 0.85) return Math.min(3, (adapt.offset || 0) + 1);
  if (avg < 0.65) return Math.max(-3, (adapt.offset || 0) - 1);
  return adapt.offset || 0;
}

const itemTagSet = (it) => new Set([...(it.tags || []), ...(it.optionTags || []).filter(Boolean), ...(it.grammarTargets || [])]);

/**
 * Tạo kế hoạch học hôm nay.
 * Phân bổ ban đầu: 50% mới · 30% ôn tập đến hạn · 20% khắc phục điểm yếu (cấu hình trong state.learn.mix).
 */
/** @param {any} state @param {{ now?: number, duration?: string }} [opts] */
export function buildPlan(state, { now = Date.now(), duration } = {}) {
  const date = todayKey(new Date(now));
  const dur = duration || state.learn.duration || 'standard';
  const totalSec = DURATIONS[dur] * 60;
  const split = adjustSplit(state.learn.split, state.profile.skills);
  const splitTotal = Object.values(split).reduce((a, b) => a + b, 0);
  const mix = state.learn.mix;
  const { unit, track, cycle, idx } = currentUnit(state);
  const stats = state.learn.itemStats;
  const offset = state.learn.adapt.offset || 0;
  const target = median(unit.items.map((i) => i.difficulty)) + offset;
  const used = new Set();
  const steps = [];

  const push = (ref, type, block, kind, est, extra = {}) => { used.add(ref); steps.push({ id: uid(), ref, type, block, kind, est, done: false, ...extra }); };
  const fill = (budget, cands, kind, block) => {
    let left = budget;
    for (const c of cands) {
      if (left < c.est * 0.5) break;
      if (used.has(c.ref)) continue;
      push(c.ref, c.type, block, c.kind || kind, c.est, c.extra);
      left -= c.est;
    }
    return Math.max(0, left);
  };
  const asCand = (it, kind) => ({ ref: it.id, type: 'item', est: it.estimatedDuration, kind });

  // các unit đã học (để ôn tập) – cùng lộ trình, trước unit hiện tại
  const units = UNITS_BY_BAND[track];
  const pastUnits = cycle > 0 ? units : units.slice(0, idx % units.length);
  const trackIdx = TRACKS.indexOf(track);
  const lowerOrEqual = TRACKS.slice(0, trackIdx + 1);
  // chỉ ôn / khắc phục bằng bài thuộc các unit đã mở (không "tiêu" trước nội dung tương lai)
  const openUnits = new Set([...pastUnits.map((u) => u.id), unit.id, ...lowerOrEqual.slice(0, -1).flatMap((t) => UNITS_BY_BAND[t].map((u) => u.id))]);
  const pool = practiceItems().filter((it) => openUnits.has(it.unitId));
  const weakTags = topWeaknesses(state.mistakes, 4, now).map((w) => w.tag);
  const due = dueCards(state.srs.cards, now);

  for (const b of BLOCKS) {
    const budget = (split[b.key] / splitTotal) * totalSec;
    let left = budget;
    const inBlock = (it) => b.skills.includes(it.skill);

    // --- MỚI ---
    const newCands = [];
    if (b.key === 'vocab') {
      unit.phrases.filter((p) => !state.srs.cards[p.id]).forEach((p) => newCands.push({ ref: p.id, type: 'learn', est: LEARN_SEC, kind: 'learn' }));
    }
    unit.items.filter(inBlock)
      .sort((x, y) => (stats[x.id] ? 1 : 0) - (stats[y.id] ? 1 : 0) || Math.abs(x.difficulty - target) - Math.abs(y.difficulty - target))
      .forEach((it) => newCands.push(asCand(it, stats[it.id] ? 'review' : 'new')));
    const newBudget = budget * mix.new;
    let carry = fill(newBudget, newCands, 'new', b.key);

    // --- ÔN TẬP ĐẾN HẠN ---
    const revCands = [];
    if (b.key === 'vocab') due.forEach((c) => revCands.push({ ref: c.id, type: 'card', est: CARD_SEC, kind: 'card' }));
    pool.filter((it) => inBlock(it) && pastUnits.some((u) => u.id === it.unitId) && stats[it.id])
      .filter((it) => !stats[it.id].lastOk || dayDiff(stats[it.id].last, date) >= 3)
      .sort((x, y) => (stats[x.id].lastScore ?? 0) - (stats[y.id].lastScore ?? 0))
      .forEach((it) => revCands.push(asCand(it, 'review')));
    carry = fill(budget * mix.review + carry, revCands, 'review', b.key);

    // --- KHẮC PHỤC ĐIỂM YẾU (Mistake Bank) ---
    const blockTags = weakTags.filter((t) => {
      const sk = TAGS[t]?.skill;
      return b.skills.includes(sk) || (b.key === 'vocab' && sk === 'grammar') || (b.key === 'writing' && sk === 'grammar');
    });
    const weakCands = blockTags.length
      ? pool.filter((it) => inBlock(it) && [...itemTagSet(it)].some((t) => blockTags.includes(t)))
        .sort((x, y) => (stats[x.id] ? (stats[x.id].lastOk ? 2 : 1) : 0) - (stats[y.id] ? (stats[y.id].lastOk ? 2 : 1) : 0))
        .map((it) => asCand(it, 'weak'))
      : [];
    carry = fill(budget * mix.weak + carry, weakCands, 'weak', b.key);

    // --- phần còn dư: thêm bài mới của unit, rồi thử thách (unit kế tiếp / bậc trên) ---
    left = fill(carry, newCands, 'new', b.key);
    // chỉ "mượn" bài của unit sau khi người học đang làm tốt (offset ≥ 1), tránh tiêu trước nội dung ngày mai
    if (left > 30 && offset >= 1) {
      const nextUnit = units[(idx + 1) % units.length];
      const upper = TRACKS[trackIdx + 1] && offset >= 2 ? UNITS_BY_BAND[TRACKS[trackIdx + 1]][0] : null;
      const stretch = [...(upper ? upper.items : []), ...(nextUnit && nextUnit !== unit ? nextUnit.items : [])]
        .filter((it) => inBlock(it) && !stats[it.id]).map((it) => ({ ...asCand(it, 'stretch') }));
      fill(left, stretch, 'stretch', b.key);
    }
  }

  const estSec = steps.reduce((a, s) => a + s.est, 0) + unit.checkpoint.reduce((a, it) => a + it.estimatedDuration, 0);
  return {
    date, duration: dur, track, unitId: unit.id, cycle,
    theme: unit.theme, themeVi: unit.themeVi, objectiveVi: unit.objectiveVi,
    offset, target: +target.toFixed(1),
    steps,
    checkpoint: { items: unit.checkpoint.map((i) => i.id), done: false, result: null },
    estSec,
    createdAt: now,
  };
}

/** Đổi thời lượng giữa buổi: giữ các bước đã làm, tạo lại phần còn lại. */
export function rebuildPlan(state, duration, now = Date.now()) {
  const old = state.learn.plan;
  const fresh = buildPlan(state, { now, duration });
  if (!old || old.date !== fresh.date) return fresh;
  const done = old.steps.filter((s) => s.done);
  const doneRefs = new Set(done.map((s) => s.ref));
  return { ...fresh, steps: [...done, ...fresh.steps.filter((s) => !doneRefs.has(s.ref))], checkpoint: old.checkpoint };
}

export function planProgress(plan) {
  if (!plan) return { done: 0, total: 0, pct: 0, nextStep: null, stepsDone: false, complete: false };
  const total = plan.steps.length + 1; // +1 checkpoint
  const done = plan.steps.filter((s) => s.done).length + (plan.checkpoint.done ? 1 : 0);
  const nextStep = plan.steps.find((s) => !s.done) || null;
  return { done, total, pct: total ? done / total : 0, nextStep, stepsDone: !nextStep, complete: plan.checkpoint.done };
}

/** Mô tả một bước (cho UI). */
export function describeStep(step) {
  if (step.type === 'learn') { const p = PHRASES[step.ref]; return { title: p?.en || step.ref, sub: 'Cụm từ mới', skill: 'vocabulary' }; }
  if (step.type === 'card') return { title: 'Ôn thẻ ghi nhớ', sub: 'Đến hạn ôn', skill: 'vocabulary' };
  const it = getItem(step.ref);
  return { title: EXERCISE_TYPES[it?.exerciseType]?.vi || step.ref, sub: it?.cefrLevel || '', skill: it?.skill };
}

/** Tóm tắt buổi học để cập nhật độ khó: độ chính xác lần đầu trên bài MỚI, làm độc lập. */
export function sessionSummary(attempts, date) {
  const today = attempts.filter((a) => a.date === date && (a.mode === 'lesson' || a.mode === 'weak') && a.kind !== 'review');
  const fresh = today.filter((a) => a.independent && ['new', 'stretch'].includes(a.kind));
  const n = fresh.length;
  const acc = n ? fresh.filter((a) => a.firstTry).length / n : 0;
  return { date, n, acc: +acc.toFixed(2) };
}

export const skillOfBlock = (key) => BLOCKS.find((b) => b.key === key)?.skills[0];
export { CORE_SKILLS };
