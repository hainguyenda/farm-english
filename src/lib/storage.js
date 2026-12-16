// Lưu toàn bộ tiến độ vào localStorage + Export/Import JSON.
// v2: thêm hồ sơ học tập (profile), Learning Engine (learn), lịch sử làm bài (attempts), SRS, Mistake Bank,
// lịch sử kiểm tra (tests), báo cáo (reports), thời gian nghe/nói (time), EXP nông trại (farm).
// Migration không xóa dữ liệu cũ: mọi trường v1 được giữ nguyên.
import { todayKey, dayDiff } from './util.js';
import { defaultProfile, defaultLearn } from '../engine/profile.js';

const KEY = 'farm-english-save-v1'; // giữ nguyên key để không mất dữ liệu người học
export const SAVE_VERSION = 2;
export { todayKey };

export const QUEST_GOALS = { listening: 3, shadowing: 3, reflex: 2, reading: 1, writing: 1 };

export function freshQuest() {
  return { date: todayKey(), listening: 0, shadowing: 0, reflex: 0, reading: 0, writing: 0, claimed: false, cursor: { listening: 0, shadowing: 0, reflex: 0 } };
}

export function defaultState() {
  return {
    version: SAVE_VERSION,
    gold: 20,
    water: 3,
    seeds: { carrot: 3, tomato: 1, sunflower: 0 },
    crops: { carrot: 0, tomato: 0, sunflower: 0 },
    plots: Array.from({ length: 9 }, () => null), // null | { crop, stage 0..3 }
    streak: 0,
    lastQuestDate: null, // ngày gần nhất hoàn thành Daily Quest
    lessonIndex: 0, // ngày bài học hiện tại (0..6, vòng lại)
    quest: freshQuest(),
    stats: { listening: 0, shadowing: 0, reflex: 0, reading: 0, writing: 0, bestScore: 0 },
    vocab: [], // từ đã thu hoạch / đã lưu
    decor: {}, // đồ trang trí đã mua
    aiLessons: {}, // ngày -> bài học AI tạo
    ai: { provider: 'gemini', key: '', model: '', level: 'B1', topics: 'Giao tiếp hằng ngày, công sở, hội thoại tự nhiên', auto: true },
    settings: { accent: 'en-US', rate: 1, sound: true, inputMode: 'auto' },
    // ----- v2 -----
    profile: defaultProfile(),
    learn: defaultLearn(),
    farm: { exp: 0 },
    attempts: [],
    conversations: {},
    srs: { cards: {} },
    mistakes: {},
    tests: [],
    reports: {},
    time: { listen: {}, speak: {} },
  };
}

/** Nâng cấp dữ liệu cũ lên v2 (thuần, không làm mất trường nào). */
export function migrate(s) {
  const d = defaultState();
  const p = s.profile || {};
  const l = s.learn || {};
  const out = {
    ...d,
    ...s,
    settings: { ...d.settings, ...s.settings },
    stats: { ...d.stats, ...s.stats },
    seeds: { ...d.seeds, ...s.seeds },
    crops: { ...d.crops, ...s.crops },
    vocab: Array.isArray(s.vocab) ? s.vocab : [],
    decor: s.decor || {},
    aiLessons: s.aiLessons || {},
    ai: { ...d.ai, ...s.ai },
    quest: { ...freshQuest(), ...s.quest, cursor: { ...freshQuest().cursor, ...(s.quest?.cursor || {}) } },
    profile: {
      ...d.profile, ...p,
      english: { ...d.profile.english, ...(p.english || {}) },
      skills: { ...d.profile.skills, ...(p.skills || {}) },
      canDo: p.canDo || {},
    },
    learn: {
      ...d.learn, ...l,
      mix: { ...d.learn.mix, ...(l.mix || {}) },
      split: { ...d.learn.split, ...(l.split || {}) },
      // người chơi v1 đang ở bài B1 ngày N -> giữ vị trí đó trong lộ trình B1
      unitProgress: { ...d.learn.unitProgress, B1: (s.lessonIndex || 0) % 7, ...(l.unitProgress || {}) },
      adapt: { ...d.learn.adapt, ...(l.adapt || {}) },
      itemStats: l.itemStats || {},
    },
    farm: { ...d.farm, ...(s.farm || {}) },
    conversations: s.conversations || {},
    attempts: Array.isArray(s.attempts) ? s.attempts : [],
    srs: { cards: s.srs?.cards || {} },
    mistakes: s.mistakes || {},
    tests: Array.isArray(s.tests) ? s.tests : [],
    reports: s.reports || {},
    time: { listen: s.time?.listen || {}, speak: s.time?.speak || {} },
  };
  // người chơi bản v1 đã có tiến độ: đánh dấu để màn chào mừng hiển thị lời giới thiệu bản mới
  if (!s.version || s.version < 2) out.migratedFrom = s.version || 1;
  out.version = SAVE_VERSION;
  return out;
}

// Gọi khi mở app: sang ngày mới thì reset quest, chuyển bài, kiểm tra streak bị đứt.
export function rollDay(s) {
  const today = todayKey();
  if (s.quest.date === today) return s;
  const next = { ...s, quest: freshQuest() };
  if (s.quest.claimed) next.lessonIndex = s.lessonIndex + 1;
  if (s.lastQuestDate && dayDiff(s.lastQuestDate, today) > 1) next.streak = 0;
  return next;
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    // sao lưu bản cũ một lần trước khi nâng cấp, phòng khi cần khôi phục
    if (!s.version || s.version < SAVE_VERSION) {
      try { if (!localStorage.getItem(KEY + '-backup-v1')) localStorage.setItem(KEY + '-backup-v1', raw); } catch { /* ignore */ }
    }
    return rollDay(migrate(s));
  } catch {
    return defaultState();
  }
}

export function save(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // hết dung lượng: rút gọn lịch sử làm bài cũ rồi thử lại (không xóa tiến độ chính)
    try { localStorage.setItem(KEY, JSON.stringify({ ...s, attempts: s.attempts.slice(-800) })); } catch { /* private mode */ }
  }
}

export function exportJSON(s) {
  // không xuất API key ra file sao lưu
  const blob = new Blob([JSON.stringify({ ...s, ai: { ...s.ai, key: '' } }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `farm-english-backup-${todayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function parseImport(text) {
  const s = JSON.parse(text);
  if (typeof s !== 'object' || !Array.isArray(s.plots) || typeof s.gold !== 'number') throw new Error('File không hợp lệ');
  return s;
}
