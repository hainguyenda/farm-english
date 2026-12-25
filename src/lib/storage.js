import { defaultProfile, defaultLearn } from '../engine/profile.js';
import { newCard } from '../engine/srs.js';
import { CORE_SKILLS } from '../engine/cefr.js';
import { todayKey } from './util.js';

export { todayKey };
export const KEY = 'english-studio-v3';
export const PREVIOUS = 'farm-english-save-v1';
export const SAVE_VERSION = 3;
export const LEVELS = ['A0','A1','A2','B1','B2','C1','C2'];
export const mapSkills = fn => Object.fromEntries(CORE_SKILLS.map(k => [k, fn(k)]));
export const validBand = b => LEVELS.includes(b) ? b : 'A1';

export function defaultState() {
  return {
    version: SAVE_VERSION, history: {}, vocab: [], aiLessons: {}, profile: defaultProfile(), learn: defaultLearn(),
    attempts: [], conversations: {}, srs: { cards: {} }, mistakes: {}, tests: [], reports: {},
    time: { listen: {}, speak: {} }, settings: { accent: 'en-US', rate: 1, inputMode: 'auto', feedback: 'end' },
    track: mapSkills(() => 'A1'), goal: 2, days: {}, sessions: [], corrections: [], assessment: {},
  };
}

const record = value => value && typeof value === 'object' && !Array.isArray(value);
const array = value => Array.isArray(value) ? value : [];

// Use an allowlist. The previous save is never overwritten, nor are its credentials copied.
export function migrate(s) {
  if (!record(s) || Number(s.version) > SAVE_VERSION) throw new Error('Phiên bản dữ liệu chưa được hỗ trợ.');
  const d = defaultState();
  const p = s.profile || {}, l = s.learn || {};
  const out = {
    ...d,
    history: s.history || { lessonIndex: s.lessonIndex, streak: s.streak, stats: s.stats, lastQuestDate: s.lastQuestDate,
      preferences: { provider: s.ai?.provider, model: s.ai?.model, auto: s.ai?.auto, level: s.ai?.level, topics: s.ai?.topics } },
    migratedFrom: s.version === 3 ? s.migratedFrom : s.version || 1,
    settings: { ...d.settings, ...s.settings },
    vocab: array(s.vocab), attempts: array(s.attempts), tests: array(s.tests), corrections: array(s.corrections),
    sessions: array(s.sessions), reports: s.reports || {}, aiLessons: s.aiLessons || {}, mistakes: s.mistakes || {},
    conversations: s.conversations || {}, days: s.days || {}, assessment: s.assessment || {},
    profile: { ...d.profile, ...p, skills: { ...d.profile.skills, ...p.skills }, english: { ...d.profile.english, ...p.english } },
    learn: { ...d.learn, ...l, unitProgress: { ...d.learn.unitProgress, B1: (s.lessonIndex || 0) % 7, ...l.unitProgress } },
    time: { listen: s.time?.listen || {}, speak: s.time?.speak || {} },
    srs: { cards: { ...s.srs?.cards } },
    goal: [1,2,3,4].includes(s.goal) ? s.goal : l.duration === 'intensive' ? 4 : l.duration === 'quick' ? 1 : 2,
    track: mapSkills(k => validBand(s.track?.[k] || p.placement?.result?.skills?.[k]?.band || p.english?.band)),
  };
  const existing = new Set(Object.values(out.srs.cards).map(c => c.en.toLowerCase()));
  for (const [i, v] of out.vocab.entries()) {
    if (!v.w || existing.has(v.w.toLowerCase())) continue;
    const id = 'import-' + i + '-' + v.w;
    out.srs.cards[id] = newCard({ id, en: v.w, vi: v.vi || '', ex: v.ex, exVi: v.exVi });
    existing.add(v.w.toLowerCase());
  }
  return out;
}

export function parseImport(text) {
  const s = JSON.parse(text, (key, value) => ['__proto__','prototype','constructor','key','apiKey','token','secret'].includes(key) ? undefined : value);
  const legacy = Array.isArray(s?.plots) && typeof s.gold === 'number';
  const study = [2,3].includes(s?.version) && record(s.profile) && Array.isArray(s.attempts);
  const objects = ['history','profile','learn','srs','mistakes','conversations','track','days','settings','assessment','time','reports','aiLessons'];
  const textField = v => v==null || typeof v==='string';
  const texts = a => a==null || (Array.isArray(a) && a.every(x=>typeof x==='string'));
  if ((!legacy && !study) || objects.some(k => s[k] != null && !record(s[k]))
    || ['vocab','attempts','sessions','tests','corrections'].some(k => s[k] != null && (!Array.isArray(s[k]) || !s[k].every(record)))
    || (s.srs?.cards != null && !record(s.srs.cards))
    || Object.values(s.srs?.cards || {}).some(c => !record(c) || typeof c.en !== 'string' || typeof c.vi !== 'string')
    || Object.values(s.days || {}).some(day => !Array.isArray(day) || !day.every(k => typeof k === 'string'))
    || Object.values(s.reports || {}).some(r => !record(r)||!texts(r.learned))
    || Object.values(s.mistakes || {}).some(m=>!record(m)||(m.ex!=null && (!Array.isArray(m.ex)||m.ex.some(e=>!record(e)||!textField(e.wrong)||!textField(e.right)))))
    || Object.values(s.conversations || {}).some(d=>!record(d)||!Number.isFinite(d.voice)||!Number.isFinite(d.typed))
    || Object.values(s.assessment || {}).some(r=>!record(r)||!LEVELS.includes(r.band))
    || s.corrections?.some(r=>!texts(r.options)||![r.id,r.tag,r.question,r.context,r.answer,r.wrong,r.why,r.date].every(textField))
    || s.attempts?.some(r=>!texts(r.tags)||![r.unitId,r.skill,r.date].every(textField))
    || s.tests?.some(r=>![r.label,r.date,r.band,r.themeVi].every(textField))
    || s.sessions?.some(r=>![r.title,r.date,r.skill,r.id].every(textField)||![r.voice,r.correct,r.questions].every(Number.isFinite))
    || s.settings?.rate!=null && !Number.isFinite(s.settings.rate)
    || s.vocab?.some(v => typeof v.w !== 'string')) throw new Error('Tệp không phải bản sao lưu hợp lệ.');
  return migrate(s);
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(PREVIOUS);
    return raw ? parseImport(raw) : defaultState();
  } catch { return { ...defaultState(), readError: true }; }
}

export function serialize(state) {
  return JSON.stringify(state, (name, v) => /^(key|apiKey|secret|token|readError)$/i.test(name) ? undefined : v);
}

export function save(state) {
  if (state.readError) return false;
  try { localStorage.setItem(KEY, serialize(state)); return true; }
  catch { return false; }
}

export function restore(state) {
  const old = localStorage.getItem(KEY);
  if (old) localStorage.setItem(KEY + '-before-import', old);
  if (!save(state)) throw new Error('Không đủ dung lượng. Dữ liệu hiện tại vẫn còn.');
}

export function exportJSON(state) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([serialize(state)], { type: 'application/json' }));
  a.download = 'english-studio-' + todayKey() + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
