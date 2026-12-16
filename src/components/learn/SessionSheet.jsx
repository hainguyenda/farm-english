import { useState } from 'react';
import Sheet from '../Sheet.jsx';
import ExerciseItem from './ExerciseItem.jsx';
import { PhraseLearn, CardReview } from './Cards.jsx';
import DailyReport from './DailyReport.jsx';
import { getItem, PHRASES, UNIT_BY_ID } from '../../content/index.js';
import { BLOCKS, DURATIONS, KIND_VI, planProgress, describeStep } from '../../engine/lessonEngine.js';
import { EXERCISE_TYPES } from '../../content/schema.js';

// Buổi học hôm nay: tổng quan lộ trình -> chạy từng bước -> checkpoint -> báo cáo.
export default function SessionSheet({ state, lang, rate, forceTyping, startBlock, api, onClose }) {
  const plan = state.learn.plan;
  const prog = planProgress(plan);
  const firstUndone = (block) => plan.steps.find((s) => !s.done && (!block || s.block === block));
  const [view, setView] = useState(() => {
    if (plan.checkpoint.done) return 'report';
    if (startBlock && firstUndone(startBlock)) return 'run';
    return 'overview';
  });
  const [current, setCurrent] = useState(() => (startBlock ? firstUndone(startBlock)?.id : null));
  const [cpIndex, setCpIndex] = useState(0);
  const [cpResults, setCpResults] = useState([]);
  const unit = UNIT_BY_ID[plan.unitId];

  const step = plan.steps.find((s) => s.id === current);
  const goNext = (doneId) => {
    const idx = plan.steps.findIndex((s) => s.id === doneId);
    const next = plan.steps.slice(idx + 1).find((s) => !s.done) || plan.steps.find((s) => !s.done && s.id !== doneId);
    if (next) setCurrent(next.id);
    else { setCurrent(null); setView('overview'); }
  };
  const finishStep = (s, info = {}) => { api.onStepDone(s, info); goNext(s.id); };

  const remainingMin = Math.max(1, Math.round((plan.steps.filter((s) => !s.done).reduce((a, s) => a + s.est, 0)) / 60));

  // ---------- Checkpoint ----------
  const cpItems = plan.checkpoint.items.map(getItem).filter(Boolean);
  if (view === 'checkpoint') {
    const it = cpItems[cpIndex];
    return (
      <Sheet title="🏁 Checkpoint cuối buổi" subtitle={`Bài ${cpIndex + 1}/${cpItems.length} · nội dung mới · không trợ giúp`} onClose={onClose}>
        <p className="mb-3 rounded-xl bg-sky-50 p-2 text-xs">Kiểm tra bạn có thật sự dùng được kiến thức hôm nay không. Nghe tối đa 2 lần, không xem chữ, không dịch. Kết quả dùng để đánh giá độc lập.</p>
        <ExerciseItem
          key={it.id} item={it} mode="assessment" reveal lang={lang} rate={1} forceTyping={forceTyping}
          onDone={(raw) => {
            api.onAttempt(it, raw, { mode: 'checkpoint', kind: 'checkpoint' });
            const results = [...cpResults, { itemId: it.id, score: raw.score, correct: raw.correct, independent: raw.input !== 'self' }];
            if (cpIndex + 1 < cpItems.length) { setCpResults(results); setCpIndex(cpIndex + 1); }
            else { api.onCheckpointDone(results); setView('report'); }
          }}
        />
      </Sheet>
    );
  }

  // ---------- Báo cáo ----------
  if (view === 'report') {
    return (
      <Sheet title="📋 Báo cáo hôm nay" subtitle={plan.themeVi} onClose={onClose}>
        <DailyReport report={state.reports[plan.date]} />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button className="btn-cream" onClick={() => setView('overview')}>Xem lộ trình</button>
          <button className="btn-green" onClick={api.onOpenProgress}>📊 Tiến bộ</button>
        </div>
        <p className="mt-2 text-center text-xs opacity-60">Có thể tiếp tục luyện tự do ở Giếng, ruộng, Quán Rosie – không giới hạn.</p>
      </Sheet>
    );
  }

  // ---------- Chạy một bước ----------
  if (view === 'run' && step) {
    const block = BLOCKS.find((b) => b.key === step.block);
    const d = describeStep(step);
    let body = null;
    if (step.type === 'item') {
      const it = getItem(step.ref);
      body = (
        <ExerciseItem key={step.id} item={it} mode="practice" lang={lang} rate={rate} forceTyping={forceTyping}
          onDone={(raw) => { api.onAttempt(it, raw, { mode: step.kind === 'weak' ? 'weak' : step.kind === 'review' ? 'review' : 'lesson', kind: step.kind }); finishStep(step, { correct: raw.correct }); }} />
      );
    } else if (step.type === 'learn') {
      const p = PHRASES[step.ref];
      body = <PhraseLearn key={step.id} phrase={p} siblings={unit?.phrases || []} lang={lang} onDone={(r) => { api.onLearnPhrase(p, r.correct); finishStep(step, r); }} />;
    } else if (step.type === 'card') {
      const c = state.srs.cards[step.ref];
      body = c
        ? <CardReview key={step.id} card={c} lang={lang} forceTyping={forceTyping} onDone={(r) => { api.onCardReviewed(c, r); finishStep(step, r); }} />
        : <button className="btn-green w-full" onClick={() => finishStep(step, { skipped: true })}>Thẻ không còn – tiếp tục</button>;
    }
    const doneCount = plan.steps.filter((s) => s.done).length;
    return (
      <Sheet title={`${block.icon} ${block.vi} · ${block.place}`} subtitle={`Bước ${doneCount + 1}/${plan.steps.length} · ${KIND_VI[step.kind] || ''} · ${d.title}`} onClose={onClose}>
        <div className="mb-3 h-2 overflow-hidden rounded-full bg-[#ecdcbc]"><div className="h-full bg-leaf-500 transition-all" style={{ width: `${prog.pct * 100}%` }} /></div>
        {body}
        <div className="mt-4 flex gap-2">
          <button className="btn-cream flex-1 text-sm" onClick={() => setView('overview')}>⏸ Tạm dừng</button>
          <button className="btn-cream flex-1 text-sm" onClick={() => finishStep(step, { skipped: true })}>Bỏ qua bước này</button>
        </div>
      </Sheet>
    );
  }

  // ---------- Tổng quan ----------
  return (
    <Sheet title={`📘 Ngày ${state.learn.unitProgress[plan.track] + (plan.checkpoint.done ? 0 : 1)} · ${plan.themeVi}`} subtitle={`${plan.track} · ${unit?.theme || ''}`} onClose={onClose}>
      <div className="card p-3 text-sm"><b>🎯 Mục tiêu giao tiếp:</b> {plan.objectiveVi}</div>

      <div className="mt-3 flex rounded-2xl bg-[#f1e2c4] p-1">
        {Object.keys(DURATIONS).map((k) => (
          <button key={k} onClick={() => api.onDuration(k)} className={`min-h-[44px] flex-1 rounded-xl text-sm font-bold ${plan.duration === k ? 'bg-white shadow' : 'opacity-60'}`}>
            {k === 'quick' ? 'Nhanh' : k === 'standard' ? 'Chuẩn' : 'Sâu'} · {DURATIONS[k]}′
          </button>
        ))}
      </div>
      <p className="mt-1 text-center text-xs opacity-70">
        Hôm nay ~{Math.round(plan.estSec / 60)} phút{plan.estSec / 60 < DURATIONS[plan.duration] - 4 ? ` (nội dung có sẵn ít hơn ${DURATIONS[plan.duration]} phút – luyện thêm tự do ở nông trại)` : ''} · còn ~{remainingMin} phút
      </p>

      <div className="mt-3 space-y-2">
        {BLOCKS.map((b) => {
          const steps = plan.steps.filter((s) => s.block === b.key);
          if (!steps.length) return null;
          const done = steps.filter((s) => s.done).length;
          return (
            <button key={b.key} onClick={() => { const s = firstUndone(b.key); if (s) { setCurrent(s.id); setView('run'); } }}
              className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left ${done === steps.length ? 'border-leaf-500 bg-leaf-300/30' : 'border-[#e7d3ad] bg-white'}`}>
              <span className="text-2xl">{b.icon}</span>
              <span className="flex-1">
                <b>{b.vi}</b> <span className="text-xs opacity-60">· {b.place}</span>
                <span className="mt-1 flex flex-wrap gap-1">
                  {steps.map((s) => <span key={s.id} title={s.type === 'item' ? EXERCISE_TYPES[getItem(s.ref)?.exerciseType]?.vi : KIND_VI[s.kind]} className={`h-2.5 w-5 rounded-full ${s.done ? (s.skipped ? 'bg-gray-300' : 'bg-leaf-500') : s.kind === 'review' || s.kind === 'card' ? 'bg-sky-300' : s.kind === 'weak' ? 'bg-orange-300' : 'bg-[#e7d3ad]'}`} />)}
                </span>
              </span>
              <span className="text-sm font-extrabold">{done}/{steps.length}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-1 text-[11px] opacity-60">Thanh màu: be = mới · xanh dương = ôn tập · cam = khắc phục điểm yếu · xanh lá = đã xong.</p>

      <div className={`mt-3 rounded-2xl border-2 p-3 ${prog.stepsDone ? 'border-orange-400 bg-orange-50' : 'border-dashed border-[#e7d3ad]'}`}>
        <p className="font-extrabold">🏁 Checkpoint cuối buổi ({cpItems.length} bài)</p>
        <p className="text-xs opacity-70">Nội dung mới, không trợ giúp – kiểm tra bạn đã dùng được kiến thức hôm nay chưa.</p>
        {plan.checkpoint.done
          ? <button className="btn-cream mt-2 w-full" onClick={() => setView('report')}>Đã xong ✓ · Xem báo cáo</button>
          : <button className="btn-orange mt-2 w-full" disabled={!prog.stepsDone} onClick={() => { setCpIndex(0); setCpResults([]); setView('checkpoint'); }}>{prog.stepsDone ? 'Làm checkpoint' : 'Hoàn thành các bước trên để mở'}</button>}
      </div>

      {!prog.stepsDone && (
        <button className="btn-green mt-3 w-full text-lg" onClick={() => { const s = firstUndone(); setCurrent(s.id); setView('run'); }}>
          {prog.done ? 'Học tiếp ▶' : 'Bắt đầu ▶'}
        </button>
      )}
    </Sheet>
  );
}
