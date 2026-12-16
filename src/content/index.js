// Content registry: điểm truy cập duy nhất tới ngân hàng nội dung.
// Thêm bài mới = thêm unit/item vào file nội dung; không cần sửa gameplay.
import { A1_UNITS } from './a1.js';
import { A2_UNITS } from './a2.js';
import { B1_UNITS } from './legacy.js';
import { PLACEMENT_ITEMS, PLACEMENT_SECTIONS } from './placement.js';
import { validateItem } from './schema.js';
import { shuffleChoice } from '../lib/util.js';

export { PLACEMENT_ITEMS, PLACEMENT_SECTIONS };
export const UNITS_BY_BAND = { A1: A1_UNITS, A2: A2_UNITS, B1: B1_UNITS };
export const UNITS = [...A1_UNITS, ...A2_UNITS, ...B1_UNITS];
export const UNIT_BY_ID = Object.fromEntries(UNITS.map((u) => [u.id, u]));
const ALL_ITEMS = [...UNITS.flatMap((u) => [...u.items, ...u.checkpoint]), ...PLACEMENT_ITEMS];
export const ITEMS = Object.fromEntries(ALL_ITEMS.map((i) => [i.id, i]));
export const PHRASES = Object.fromEntries(UNITS.flatMap((u) => u.phrases).map((p) => [p.id, p]));
export const getItem = (id) => ITEMS[id];
export const TRACKS = Object.keys(UNITS_BY_BAND);

/** Lộ trình có nội dung gần nhất (không vượt quá bậc của người học). */
export function trackFor(band) {
  if (UNITS_BY_BAND[band]) return band;
  return ['B2', 'C1', 'C2'].includes(band) ? 'B1' : 'A1';
}

/** Bài luyện tập (không gồm bài chỉ dùng để đánh giá). */
export const practiceItems = () => UNITS.flatMap((u) => u.items);

export function validateAll() {
  const errors = ALL_ITEMS.flatMap(validateItem);
  const ids = new Set();
  for (const i of ALL_ITEMS) { if (ids.has(i.id)) errors.push(`Trùng id: ${i.id}`); ids.add(i.id); }
  for (const i of ALL_ITEMS) {
    for (const q of i.questions || []) if (q.options[q.answer] == null) errors.push(`${i.id}: câu hỏi đọc sai đáp án`);
  }
  return errors;
}

/** Bài học theo định dạng cũ cho các màn hình nông trại (Giếng, Shadowing, Rosie, Bảng tin, Nhật ký). */
export function unitToLegacy(unit) {
  const L = unit.items.filter((i) => i.exerciseType === 'listen_choose');
  const R = unit.items.filter((i) => i.exerciseType === 'quick_response');
  const reading = unit.items.find((i) => i.exerciseType === 'read_choose');
  return {
    unitId: unit.id,
    day: unit.day, topic: unit.theme, topicVi: unit.themeVi,
    listening: L.map((i) => ({ id: i.id, difficulty: i.difficulty, lines: i.audio.lines, vi: i.translation || '', q: i.prompt, ...pick(shuffleChoice(i.options, i.answer, i.id)) })),
    shadowing: unit.shadowing.map(([t, vi]) => ({ t, vi })),
    reflex: R.map((i) => ({ q: i.transcript, vi: i.translation || '', frame: i.frame || '', sample: i.samples?.[0] || '' })),
    vocab: unit.phrases.map((p) => ({ w: p.en, ipa: '', pos: 'cụm từ', vi: p.vi, ex: p.ex || p.en, exVi: p.exVi || p.vi })),
    reading: reading ? {
      title: reading.title, text: reading.passage, gloss: reading.gloss,
      questions: reading.questions.map((q, k) => { const s = shuffleChoice(q.options, q.answer, reading.id + k); return { q: q.q, options: s.options, answer: s.answer }; }),
    } : null,
    writing: unit.diary || null,
  };
}
const pick = ({ options, answer }) => ({ options, answer });
