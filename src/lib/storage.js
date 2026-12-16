// Lưu toàn bộ tiến độ vào localStorage + Export/Import JSON.
const KEY = 'farm-english-save-v1';

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

export const QUEST_GOALS = { listening: 3, shadowing: 3, reflex: 2, reading: 1, writing: 1 };

export function freshQuest() {
  return { date: todayKey(), listening: 0, shadowing: 0, reflex: 0, reading: 0, writing: 0, claimed: false, cursor: { listening: 0, shadowing: 0, reflex: 0 } };
}

export function defaultState() {
  return {
    version: 1,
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
  };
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
    const d = defaultState();
    const s = JSON.parse(raw);
    return rollDay({ ...d, ...s, settings: { ...d.settings, ...s.settings }, stats: { ...d.stats, ...s.stats }, seeds: { ...d.seeds, ...s.seeds }, crops: { ...d.crops, ...s.crops }, vocab: Array.isArray(s.vocab) ? s.vocab : [],
      decor: s.decor || {}, aiLessons: s.aiLessons || {}, ai: { ...d.ai, ...s.ai },
      quest: { ...freshQuest(), ...s.quest, cursor: { ...freshQuest().cursor, ...(s.quest?.cursor || {}) } } });
  } catch {
    return defaultState();
  }
}

export function save(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* quota / private mode */ }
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
