// Content schema: mọi bài tập đều được chuẩn hóa về cùng một metadata,
// để có thể thêm hàng nghìn bài mà không sửa logic gameplay.
//
// Item metadata (bắt buộc): id, skill, cefrLevel, difficulty (0..59), topic, learningObjective,
// canDoId, exerciseType, prompt, audio, transcript, acceptedAnswers, rubric, vocabulary,
// grammarTargets, estimatedDuration (giây), contentVersion, assessmentOnly.
// Trường riêng theo loại: options, answer, optionTags, explanation, keyPhrase, translation,
// accept (RegExp[]), samples, frame, checks, questions, passage, tiles, tags.
import { bandOf } from '../engine/cefr.js';

export const CONTENT_VERSION = '2.0.0';

export const EXERCISE_TYPES = {
  listen_choose: { skill: 'listening', vi: 'Nghe & chọn', sec: 60 },
  dictation: { skill: 'listening', vi: 'Nghe chép', sec: 75 },
  fill_blank: { skill: 'listening', vi: 'Nghe điền từ', sec: 50 },
  listen_repeat: { skill: 'speaking', vi: 'Nghe & nói lại', sec: 45 },
  quick_response: { skill: 'speaking', vi: 'Phản xạ nhanh', sec: 60 },
  read_choose: { skill: 'reading', vi: 'Đọc hiểu', sec: 150 },
  build_sentence: { skill: 'writing', vi: 'Sắp xếp câu', sec: 50 },
  complete_sentence: { skill: 'writing', vi: 'Hoàn thành câu', sec: 50 },
  vocab_choose: { skill: 'vocabulary', vi: 'Cụm từ', sec: 25 },
  grammar_choose: { skill: 'grammar', vi: 'Ngữ pháp', sec: 30 },
};

const REQUIRED = ['id', 'skill', 'cefrLevel', 'difficulty', 'topic', 'exerciseType', 'prompt', 'estimatedDuration', 'contentVersion'];

const lines = (arr) => (arr || []).map((l) => (Array.isArray(l) ? { s: l[0], t: l[1] } : l));

/**
 * Chuẩn hóa một bài từ dạng gọn trong file nội dung.
 * ctx: { unitId, topic, objective, canDo, band, assessmentOnly }
 */
export function makeItem(type, id, raw, ctx = {}) {
  const meta = EXERCISE_TYPES[type];
  if (!meta) throw new Error(`Loại bài không hợp lệ: ${type}`);
  const audioLines = raw.lines ? lines(raw.lines) : raw.audioText ? [{ s: raw.speaker || 'A', t: raw.audioText }] : null;
  const transcript = raw.transcript || (audioLines ? audioLines.map((l) => l.t).join(' ') : '');
  const difficulty = raw.d ?? ctx.difficulty ?? 2;
  const item = {
    id,
    unitId: ctx.unitId || null,
    skill: raw.skill || meta.skill,
    cefrLevel: bandOf(difficulty),
    difficulty,
    topic: ctx.topic || raw.topic || 'general',
    learningObjective: raw.objective || ctx.objective || '',
    canDoId: raw.canDo || ctx.canDo?.[meta.skill] || null,
    exerciseType: type,
    prompt: raw.prompt || raw.q || '',
    audio: audioLines ? { lines: audioLines } : null,
    transcript,
    acceptedAnswers: raw.acceptedAnswers || (raw.accept && !(raw.accept[0] instanceof RegExp) ? raw.accept : []),
    rubric: raw.rubric || null,
    vocabulary: raw.vocab || [],
    grammarTargets: raw.grammar || [],
    estimatedDuration: raw.sec || meta.sec,
    contentVersion: CONTENT_VERSION,
    assessmentOnly: !!(raw.assessmentOnly ?? ctx.assessmentOnly),
    tags: raw.tags || [],
  };
  // trường riêng theo loại
  if (raw.o) { item.options = raw.o; item.answer = raw.a; }
  if (raw.otags) item.optionTags = raw.otags;
  if (raw.why) item.explanation = raw.why;
  if (raw.key) item.keyPhrase = raw.key;
  if (raw.vi) item.translation = raw.vi;
  if (raw.accept && raw.accept[0] instanceof RegExp) item.accept = raw.accept;
  if (raw.acceptAll) item.acceptAll = raw.acceptAll;
  if (raw.samples) item.samples = raw.samples;
  if (raw.frame) item.frame = raw.frame;
  if (raw.checks) item.checks = raw.checks;
  if (raw.minWords != null) item.minWords = raw.minWords;
  if (raw.passage) { item.passage = raw.passage; item.title = raw.title || ''; item.gloss = raw.gloss || {}; }
  if (raw.qs) item.questions = raw.qs.map((q) => ({ q: q.q, options: q.o, answer: q.a, why: q.why || '', tag: q.tag || 'reading-detail' }));
  if (raw.tiles) item.tiles = raw.tiles;
  if (raw.blankText) item.blankText = raw.blankText;
  const DEFAULT_PROMPT = { listen_repeat: 'Nghe rồi nói lại câu này', quick_response: 'Nghe câu hỏi và trả lời bằng giọng nói', read_choose: 'Đọc và trả lời câu hỏi' };
  if (!item.prompt && DEFAULT_PROMPT[type]) item.prompt = DEFAULT_PROMPT[type];
  if (raw.rubric == null && type === 'quick_response') item.rubric = { type: 'task-content', note: 'Chấm nội dung từ transcript; không chấm phát âm.' };
  return item;
}

export function validateItem(item) {
  const errors = REQUIRED.filter((k) => item[k] == null || item[k] === '').map((k) => `${item.id}: thiếu ${k}`);
  const t = item.exerciseType;
  if (['listen_choose', 'vocab_choose', 'grammar_choose'].includes(t) && (!Array.isArray(item.options) || item.options[item.answer] == null)) errors.push(`${item.id}: đáp án không hợp lệ`);
  if (['listen_choose', 'dictation', 'fill_blank', 'listen_repeat'].includes(t) && !item.audio) errors.push(`${item.id}: thiếu audio`);
  if (['fill_blank', 'complete_sentence', 'build_sentence'].includes(t) && !item.acceptedAnswers.length) errors.push(`${item.id}: thiếu acceptedAnswers`);
  if (t === 'build_sentence' && !item.tiles?.length) errors.push(`${item.id}: thiếu tiles`);
  if (t === 'read_choose' && (!item.passage || !item.questions?.length)) errors.push(`${item.id}: thiếu passage/questions`);
  if (t === 'quick_response' && !item.audio) errors.push(`${item.id}: thiếu câu hỏi audio`);
  return errors;
}

/**
 * Tạo một Unit (một ngày học có chủ đề xuyên suốt).
 * def: { id, band, day, theme, themeVi, objectiveVi, canDo:{listening,speaking,...}, grammar, phrases, shadowing, diary,
 *        items: [[type, id, raw]], checkpoint: [[type, id, raw]] }
 */
export function makeUnit(def) {
  const ctx = { unitId: def.id, topic: def.theme, objective: def.objectiveVi, canDo: def.canDo };
  const items = def.items.map(([type, id, raw]) => makeItem(type, `${def.id}-${id}`, { grammar: def.grammar, ...raw }, ctx));
  const checkpoint = (def.checkpoint || []).map(([type, id, raw]) => makeItem(type, `${def.id}-cp-${id}`, { grammar: def.grammar, ...raw }, { ...ctx, assessmentOnly: true }));
  const phrases = (def.phrases || []).map(([en, vi, ex = '', exVi = ''], i) => ({ id: `${def.id}-p${i + 1}`, en, vi, ex, exVi, unitId: def.id, band: def.band, topic: def.theme }));
  return { ...def, items, checkpoint, phrases };
}
