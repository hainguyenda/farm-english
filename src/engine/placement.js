// Placement Test thích ứng (~10–15 phút). Độ khó mỗi phần tự điều chỉnh theo câu trả lời.
// Kết quả chỉ là ƯỚC TÍNH; phần nào thiếu bằng chứng sẽ hiện "Chưa đủ dữ liệu" / "Chưa đánh giá".
import { PLACEMENT_ITEMS, PLACEMENT_SECTIONS, UNITS_BY_BAND, trackFor } from '../content/index.js';
import { expected } from './skillModel.js';
import { CORE_SKILLS, OVERALL_WEIGHTS, SKILL_VI, bandOf, subLabel, clamp, canDoFor, BANDS } from './cefr.js';
import { tagVi } from './mistakes.js';

const MAX_IDX = 29; // ngân hàng đề hiện đo tới B1.10

export function createPlacement({ withSpeaking = true, start = 10 } = {}) {
  const sections = PLACEMENT_SECTIONS.filter((s) => withSpeaking || !s.needsMic);
  return { sections, sec: 0, answered: 0, used: [], start, theta: {}, responses: [], skipped: withSpeaking ? [] : ['speaking'] };
}

const sectionTheta = (pl, skill) => {
  if (pl.theta[skill] != null) return pl.theta[skill];
  const done = Object.values(pl.theta);
  return done.length ? done.reduce((a, b) => a + b, 0) / done.length : pl.start;
};

/** Bài tiếp theo (gần độ khó ước tính + 1 một chút để thử thách), hoặc null nếu hết. */
export function nextPlacementItem(pl) {
  const s = pl.sections[pl.sec];
  if (!s) return null;
  const theta = sectionTheta(pl, s.skill);
  const pool = PLACEMENT_ITEMS.filter((it) => it.skill === s.skill && s.types.includes(it.exerciseType) && !pl.used.includes(it.id));
  if (!pool.length) return null;
  return pool.sort((a, b) => Math.abs(a.difficulty - (theta + 1)) - Math.abs(b.difficulty - (theta + 1)))[0];
}

/** Ghi nhận câu trả lời. result: { score, correct, skipped?, tags? } */
export function answerPlacement(pl, item, result) {
  const s = pl.sections[pl.sec];
  const k = pl.responses.filter((r) => r.skill === s.skill && !r.skipped).length;
  const theta0 = sectionTheta(pl, s.skill);
  let theta = theta0;
  if (!result.skipped) {
    const K = 8 / (1 + 0.6 * k);
    theta = clamp(theta0 + K * (result.score - expected(theta0, item.difficulty)), 0, MAX_IDX);
  }
  const responses = [...pl.responses, { itemId: item.id, skill: s.skill, difficulty: item.difficulty, score: result.score, correct: result.correct, skipped: !!result.skipped, tags: result.tags || [], qn: item.questions?.length || 1 }];
  const inSection = responses.filter((r) => r.skill === s.skill).length;
  let sec = pl.sec;
  let skipped = pl.skipped;
  // bỏ phần Nói giữa chừng (micro lỗi) -> đánh dấu chưa đánh giá
  if (result.skipSection) { sec += 1; skipped = [...skipped, s.skill]; }
  else if (inSection >= s.count) sec += 1;
  return { ...pl, sec, used: [...pl.used, item.id], theta: result.skipped && !k ? pl.theta : { ...pl.theta, [s.skill]: theta }, responses, answered: pl.answered + 1, skipped };
}

export const placementProgress = (pl) => {
  const total = pl.sections.reduce((a, s) => a + s.count, 0);
  return { answered: pl.answered, total, section: pl.sections[pl.sec] || null, secIndex: pl.sec, secTotal: pl.sections.length };
};

/** Tổng hợp kết quả. */
export function finishPlacement(pl, date) {
  const skills = {};
  for (const s of pl.sections) {
    const rs = pl.responses.filter((r) => r.skill === s.skill && !r.skipped);
    if (pl.skipped.includes(s.skill) || rs.length === 0) { skills[s.skill] = { assessed: false, reason: pl.skipped.includes(s.skill) ? 'skipped' : 'none' }; continue; }
    const n = rs.reduce((a, r) => a + (r.qn || 1), 0);
    const correct = rs.filter((r) => r.correct).length;
    const theta = pl.theta[s.skill];
    // độ tin cậy: số bằng chứng + kết quả có "hội tụ" (vừa có đúng vừa có sai quanh mức ước tính)
    const mixed = rs.some((r) => r.correct) && rs.some((r) => !r.correct);
    const confidence = n >= 4 && mixed ? 'medium' : n >= 2 ? 'low' : 'none';
    const passedByBand = {};
    rs.filter((r) => r.score >= 0.8).forEach((r) => { const b = bandOf(r.difficulty); passedByBand[b] = (passedByBand[b] || 0) + (r.qn || 1); });
    const atCeiling = theta >= MAX_IDX - 1 && rs.every((r) => r.correct);
    skills[s.skill] = { assessed: confidence !== 'none', theta, label: subLabel(theta) + (atCeiling ? '+' : ''), band: bandOf(theta), n, correct, total: rs.length, confidence, passedByBand, atCeiling };
  }
  if (!skills.speaking) skills.speaking = { assessed: false, reason: 'skipped' };
  skills.pronunciation = { assessed: false, reason: 'not-supported' };

  const core = CORE_SKILLS.filter((k) => skills[k]?.assessed);
  let overall = null;
  if (core.length >= 2) {
    const w = core.reduce((a, k) => a + OVERALL_WEIGHTS[k], 0);
    overall = core.reduce((a, k) => a + OVERALL_WEIGHTS[k] * skills[k].theta, 0) / w;
  }
  const band = overall == null ? null : bandOf(overall);
  const atCeiling = overall != null && overall >= MAX_IDX - 1;

  const assessed = Object.entries(skills).filter(([, v]) => v.assessed && v.theta != null);
  const strengths = overall == null ? [] : assessed.filter(([, v]) => v.theta >= overall + 2).map(([k]) => SKILL_VI[k]);
  const weaknesses = overall == null ? [] : assessed.filter(([, v]) => v.theta <= overall - 2).map(([k]) => SKILL_VI[k]);
  const tagCount = {};
  pl.responses.filter((r) => !r.correct && !r.skipped).forEach((r) => r.tags.forEach((t) => { tagCount[t] = (tagCount[t] || 0) + 1; }));
  const weakTags = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => tagVi(t));
  const overallConfidence = core.length < 2 ? 'none' : core.length >= 3 && core.every((k) => skills[k].confidence === 'medium') ? 'medium' : 'low';

  const nextBand = band ? BANDS[Math.min(BANDS.indexOf(band) + 1, 5)] : 'A1';
  const goalSkill = weaknesses.length ? Object.keys(SKILL_VI).find((k) => SKILL_VI[k] === weaknesses[0]) : 'speaking';
  const goal = canDoFor(band || 'A1', goalSkill === 'vocabulary' || goalSkill === 'grammar' ? 'speaking' : goalSkill)[0] || canDoFor(nextBand)[0];

  return {
    date, skills, overall, band, atCeiling, overallConfidence,
    label: overall == null ? 'Chưa đủ dữ liệu' : subLabel(overall) + (atCeiling ? '+' : ''),
    strengths, weaknesses, weakTags,
    goal: goal ? goal.vi : '',
    plan7: makeSevenDayPlan(band || 'A1', skills),
    note: atCeiling ? 'Ngân hàng đề hiện chỉ đo tới B1. Kết quả của bạn có thể cao hơn – sẽ có bài đánh giá B2+ ở các phiên bản sau.' : '',
  };
}

/** Lộ trình 7 ngày đầu từ nội dung thật của app. */
export function makeSevenDayPlan(band, skills) {
  const track = trackFor(band);
  const units = UNITS_BY_BAND[track];
  const L = skills.listening?.theta, S = skills.speaking?.theta;
  const focus = L != null && S != null ? (L < S ? 'Ưu tiên thêm thời gian Nghe' : S < L ? 'Ưu tiên thêm thời gian Nói' : 'Cân bằng Nghe – Nói') : S == null ? 'Bật micro để luyện và đánh giá phần Nói' : 'Cân bằng Nghe – Nói';
  return Array.from({ length: 7 }, (_, i) => {
    const u = units[i % units.length];
    const repeat = i >= units.length;
    return { day: i + 1, unitId: u.id, themeVi: repeat ? `Ôn tập: ${u.themeVi}` : u.themeVi, objectiveVi: u.objectiveVi, focus, repeat };
  });
}

/** Áp kết quả kiểm tra đầu vào vào hồ sơ người học (giữ nguyên bằng chứng cũ của kỹ năng chưa được đo). */
export function applyPlacement(state, result) {
  const skills = { ...state.profile.skills };
  for (const [k, v] of Object.entries(result.skills)) {
    if (!v.assessed || v.theta == null || !skills[k]) continue;
    skills[k] = { theta: v.theta, source: 'placement', n: v.n, indep: v.n, sessions: [result.date], passedByBand: v.passedByBand, history: [{ d: result.date, t: +v.theta.toFixed(2) }], updated: result.date };
  }
  const english = result.band
    ? { band: result.band, source: 'placement', date: result.date }
    : state.profile.english.band ? state.profile.english : { band: 'A1', source: 'self', date: result.date };
  const test = { type: 'placement', date: result.date, label: result.label, band: result.band, confidence: result.overallConfidence, skills: Object.fromEntries(Object.entries(result.skills).map(([k, v]) => [k, v.assessed ? v.label : null])) };
  return {
    ...state,
    profile: { ...state.profile, skills, english, placement: { date: result.date, result }, onboarded: true, startChoice: state.profile.startChoice || 'placement' },
    learn: { ...state.learn, plan: null },
    tests: [...state.tests, test].slice(-50),
  };
}
