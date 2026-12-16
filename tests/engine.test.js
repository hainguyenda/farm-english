import { describe, it, expect } from 'vitest';
import { validateAll, UNITS_BY_BAND, ITEMS, PLACEMENT_ITEMS, unitToLegacy } from '../src/content/index.js';
import { subLabel, levelIndex, bandOf, CAN_DO, BANDS, SKILLS } from '../src/engine/cefr.js';
import { newSkill, updateSkill, skillStatus } from '../src/engine/skillModel.js';
import { newCard, review, isDue, dueCards } from '../src/engine/srs.js';
import { gradeItem, gradeQuickResponse, findIssues } from '../src/engine/grading.js';
import { recordTags, topWeaknesses } from '../src/engine/mistakes.js';
import { defaultState, migrate } from '../src/lib/storage.js';
import { applyAttempt, englishLevel, farmLevel, isIndependent } from '../src/engine/profile.js';
import { buildPlan, planProgress, nextOffset, rebuildPlan } from '../src/engine/lessonEngine.js';
import { createPlacement, nextPlacementItem, answerPlacement, finishPlacement, applyPlacement } from '../src/engine/placement.js';
import { buildDailyReport } from '../src/engine/report.js';
import { weekCompare, dailySeries } from '../src/engine/analytics.js';

const D = '2026-12-16';

describe('content', () => {
  it('mọi bài đều hợp lệ theo schema', () => {
    expect(validateAll()).toEqual([]);
  });
  it('có 7 ngày A1, mẫu A2 và đề kiểm tra đầu vào', () => {
    expect(UNITS_BY_BAND.A1).toHaveLength(7);
    expect(UNITS_BY_BAND.A2.length).toBeGreaterThanOrEqual(2);
    expect(PLACEMENT_ITEMS.every((i) => i.assessmentOnly)).toBe(true);
    for (const u of UNITS_BY_BAND.A1) {
      expect(u.phrases.length).toBeGreaterThanOrEqual(6);
      expect(u.checkpoint.every((i) => i.assessmentOnly)).toBe(true);
      const skills = new Set(u.items.map((i) => i.skill));
      ['listening', 'speaking', 'reading', 'writing', 'vocabulary', 'grammar'].forEach((s) => expect(skills.has(s)).toBe(true));
    }
  });
  it('metadata đầy đủ', () => {
    const it0 = ITEMS['a1-u1-l1'];
    ['id', 'skill', 'cefrLevel', 'difficulty', 'topic', 'learningObjective', 'canDoId', 'exerciseType', 'prompt', 'audio', 'transcript', 'acceptedAnswers', 'rubric', 'vocabulary', 'grammarTargets', 'estimatedDuration', 'contentVersion', 'assessmentOnly']
      .forEach((k) => expect(it0).toHaveProperty(k));
  });
  it('adapter cũ trộn đáp án nhưng giữ đúng đáp án', () => {
    const l = unitToLegacy(UNITS_BY_BAND.A1[0]);
    const src = UNITS_BY_BAND.A1[0].items.find((i) => i.exerciseType === 'listen_choose');
    expect(l.listening[0].options[l.listening[0].answer]).toBe(src.options[src.answer]);
    expect(l.reading.questions).toHaveLength(2);
  });
});

describe('CEFR', () => {
  it('60 level nội bộ', () => {
    expect(subLabel(0)).toBe('A1.1');
    expect(subLabel(59)).toBe('C2.10');
    expect(levelIndex('B1.3')).toBe(22);
    expect(bandOf(15)).toBe('A2');
    BANDS.forEach((b) => expect(CAN_DO.filter((c) => c.band === b).length).toBeGreaterThanOrEqual(8));
  });
});

describe('skill model', () => {
  it('không đủ bằng chứng -> chưa đủ dữ liệu', () => {
    expect(skillStatus(newSkill()).label).toBe('Chưa đánh giá');
    let s = newSkill();
    s = updateSkill(s, { difficulty: 3, score: 1, weight: 1, k: 1.2, date: D, independent: true });
    expect(skillStatus(s).label).toBe('Chưa đủ dữ liệu');
  });
  it('làm đúng bài khó -> tăng, sai bài dễ -> giảm', () => {
    let s = { ...newSkill(5), n: 5 };
    const up = updateSkill(s, { difficulty: 9, score: 1, weight: 1, k: 2, date: D, independent: true });
    const down = updateSkill(s, { difficulty: 1, score: 0, weight: 1, k: 2, date: D, independent: true });
    expect(up.theta).toBeGreaterThan(5);
    expect(down.theta).toBeLessThan(5);
  });
  it('lặp bài dễ không đẩy lên bậc cao (bị chặn bởi bằng chứng)', () => {
    let s = newSkill(2);
    for (let i = 0; i < 300; i++) s = updateSkill(s, { difficulty: 3, score: 1, weight: 1, k: 1.2, date: `2026-12-${String(1 + (i % 28)).padStart(2, '0')}`, independent: true });
    const st = skillStatus(s);
    expect(st.band).toBe('A1');
  });
});

describe('SRS (FSRS)', () => {
  it('nhớ -> giãn cách, quên -> học lại sớm', () => {
    const t0 = Date.UTC(2026, 11, 1);
    let c = newCard({ id: 'x', en: 'Hi', vi: 'Chào' });
    c = review(c, 3, t0);
    expect(c.state).toBe('review');
    expect(isDue(c, t0 + 2 * 86400000)).toBe(true);
    const c2 = review(c, 3, t0 + 86400000);
    expect(c2.due - (t0 + 86400000)).toBeGreaterThan(86400000);
    const c3 = review(c2, 1, c2.due);
    expect(c3.state).toBe('learning');
    expect(c3.lapses).toBe(1);
    expect(dueCards({ x: c3 }, c3.due + 1)).toHaveLength(1);
  });
});

describe('grading', () => {
  it('quick response chấp nhận nhiều câu trả lời hợp lý', () => {
    const item = ITEMS['a1-u5-s4'];
    ['I had some bread.', "I didn't eat anything.", 'I just had coffee.'].forEach((t) => expect(gradeQuickResponse(item, t).correct).toBe(true));
    expect(gradeQuickResponse(item, 'Tôi ăn bánh mì').correct).toBe(false);
  });
  it('phát hiện lỗi quá khứ và sửa', () => {
    const issues = findIssues('Yesterday I go to market');
    expect(issues[0].tag).toBe('past-simple');
    expect(issues[0].corrected).toBe('Yesterday I went to market');
    expect(findIssues("Yesterday I didn't go to work")).toHaveLength(0);
    expect(findIssues('She like coffee')[0].right).toBe('She likes');
  });
  it('chấm điền từ / sắp xếp câu / nghe chép', () => {
    expect(gradeItem(ITEMS['a1-u1-l6'], 'Without').correct).toBe(true);
    expect(gradeItem(ITEMS['a1-u1-w1'], 'I get up at seven every day.').correct).toBe(true);
    expect(gradeItem(ITEMS['a1-u1-l5'], 'i drink coffee every morning').correct).toBe(true);
    expect(gradeItem(ITEMS['a1-u1-l5'], 'i drink tea').correct).toBe(false);
  });
});

describe('mistake bank', () => {
  it('lỗi lặp lại được ưu tiên', () => {
    let b = {};
    b = recordTags(b, { tags: ['past-simple'], correct: false, date: D });
    b = recordTags(b, { tags: ['past-simple'], correct: false, date: D });
    b = recordTags(b, { tags: ['article'], correct: false, date: D });
    expect(topWeaknesses(b, 2, new Date(D).getTime())[0].tag).toBe('past-simple');
  });
});

describe('storage migration', () => {
  it('giữ nguyên dữ liệu v1 và thêm trường v2', () => {
    const v1 = { version: 1, gold: 123, water: 4, plots: Array(9).fill(null), vocab: [{ w: 'latte' }], streak: 5, quest: { date: D }, lessonIndex: 3 };
    const s = migrate(v1);
    expect(s.gold).toBe(123);
    expect(s.vocab).toHaveLength(1);
    expect(s.streak).toBe(5);
    expect(s.lessonIndex).toBe(3);
    expect(s.version).toBe(2);
    expect(s.profile.onboarded).toBe(false);
    expect(s.migratedFrom).toBe(1);
    expect(Object.keys(s.profile.skills)).toEqual(SKILLS);
  });
});

describe('profile & attempts', () => {
  it('trợ giúp không được tính là độc lập; gõ phím không là bằng chứng Nói', () => {
    expect(isIndependent({ skill: 'listening', replays: 0, tries: 1 })).toBe(true);
    expect(isIndependent({ skill: 'listening', usedTranscript: true })).toBe(false);
    expect(isIndependent({ skill: 'speaking', input: 'typed' })).toBe(false);
    let s = defaultState();
    s = applyAttempt(s, { itemId: 'a1-u1-s3', skill: 'speaking', type: 'quick_response', difficulty: 2, mode: 'lesson', score: 1, correct: true, input: 'typed', date: D });
    expect(s.profile.skills.speaking.n).toBe(0);
    expect(s.attempts).toHaveLength(1);
  });
  it('farm level tách khỏi english level', () => {
    expect(farmLevel(0).level).toBe(1);
    expect(farmLevel(1000).level).toBeGreaterThan(3);
    const s = defaultState();
    expect(englishLevel(s.profile).status).toBe('none');
  });
});

describe('lesson engine', () => {
  const start = () => {
    const s = defaultState();
    return { ...s, profile: { ...s.profile, onboarded: true, english: { band: 'A1', source: 'self', date: D } } };
  };
  it('tạo kế hoạch 30 phút có đủ khối và checkpoint', () => {
    const p = buildPlan(start(), { now: new Date(D + 'T09:00:00').getTime() });
    expect(p.unitId).toBe('a1-u1');
    const blocks = new Set(p.steps.map((x) => x.block));
    ['listening', 'speaking', 'reading', 'writing', 'vocab'].forEach((b) => expect(blocks.has(b)).toBe(true));
    expect(p.checkpoint.items.length).toBeGreaterThan(0);
    const ls = p.steps.filter((x) => x.block === 'listening' || x.block === 'speaking').reduce((a, x) => a + x.est, 0);
    const all = p.steps.reduce((a, x) => a + x.est, 0);
    expect(ls / all).toBeGreaterThan(0.5);
    expect(p.steps.some((x) => p.checkpoint.items.includes(x.ref))).toBe(false); // checkpoint không lẫn vào luyện tập
  });
  it('quick ngắn hơn intensive', () => {
    const s = start();
    const q = buildPlan(s, { duration: 'quick' });
    const i = buildPlan(s, { duration: 'intensive' });
    expect(q.steps.length).toBeLessThan(i.steps.length);
    const r = rebuildPlan({ ...s, learn: { ...s.learn, plan: { ...q, steps: q.steps.map((x, k) => (k === 0 ? { ...x, done: true } : x)) } } }, 'standard');
    expect(r.steps[0].done).toBe(true);
    expect(planProgress(r).done).toBe(1);
  });
  it('không đổi độ khó vì một buổi kém; cần nhiều buổi', () => {
    expect(nextOffset({ offset: 0, sessions: [{ n: 6, acc: 0.2 }] })).toBe(0);
    expect(nextOffset({ offset: 0, sessions: [{ n: 6, acc: 0.9 }, { n: 6, acc: 0.95 }, { n: 5, acc: 0.9 }] })).toBe(1);
    expect(nextOffset({ offset: 0, sessions: [{ n: 6, acc: 0.5 }, { n: 6, acc: 0.4 }, { n: 5, acc: 0.6 }] })).toBe(-1);
  });
  it('lỗi trong Mistake Bank được đưa vào bài khắc phục', () => {
    let s = start();
    s = { ...s, learn: { ...s.learn, unitProgress: { ...s.learn.unitProgress, A1: 5 } } };
    s.mistakes = { 'past-simple': { n: 5, ok: 0, last: D, ex: [] } };
    const p = buildPlan(s, { now: new Date(D + 'T09:00:00').getTime() });
    expect(p.steps.some((x) => x.kind === 'weak')).toBe(true);
  });
});

describe('placement', () => {
  it('thích ứng: trả lời đúng hết -> bậc cao, sai hết -> A1', () => {
    const run = (good, withSpeaking) => {
      let pl = createPlacement({ withSpeaking });
      let item;
      let guard = 0;
      while ((item = nextPlacementItem(pl)) && guard++ < 60) pl = answerPlacement(pl, item, { score: good ? 1 : 0, correct: good });
      return finishPlacement(pl, D);
    };
    const hi = run(true, true);
    const lo = run(false, false);
    expect(['B1']).toContain(hi.band);
    expect(lo.band).toBe('A1');
    expect(lo.skills.speaking.assessed).toBe(false);
    expect(lo.skills.pronunciation.assessed).toBe(false);
    expect(hi.plan7).toHaveLength(7);
    const s = applyPlacement(defaultState(), lo);
    expect(s.profile.english.band).toBe('A1');
    expect(s.profile.onboarded).toBe(true);
    expect(s.tests).toHaveLength(1);
  });
});

describe('analytics & report', () => {
  it('không có dữ liệu -> báo chưa đủ', () => {
    const s = defaultState();
    expect(weekCompare(s.attempts, {}).enough).toBe(false);
    expect(dailySeries(s.attempts, { days: 7 }).enough).toBe(false);
    expect(buildDailyReport(s, D).empty).toBe(true);
  });
  it('báo cáo dựa trên dữ liệu thật', () => {
    let s = defaultState();
    for (let i = 0; i < 3; i++) s = applyAttempt(s, { itemId: 'a1-u1-l3', skill: 'listening', type: 'listen_choose', difficulty: 3, mode: 'lesson', kind: 'new', score: 1, correct: true, input: 'tap', tags: ['price'], date: D, audioSec: 4 });
    const r = buildDailyReport(s, D);
    expect(r.empty).toBe(false);
    expect(r.good.join(' ')).toMatch(/giá tiền/);
    expect(r.stats.listen).toMatch(/giây/);
  });
});
