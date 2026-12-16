import { useMemo, useState } from 'react';
import Sheet from '../Sheet.jsx';
import ExerciseItem from './ExerciseItem.jsx';
import { createPlacement, nextPlacementItem, answerPlacement, finishPlacement, placementProgress } from '../../engine/placement.js';
import { sttSupported } from '../../lib/speech.js';
import { SKILL_VI, SKILL_ICON, BAND_INFO } from '../../engine/cefr.js';
import { CONFIDENCE_VI } from '../../engine/skillModel.js';
import { todayKey } from '../../lib/util.js';

const ORDER = ['listening', 'speaking', 'reading', 'writing', 'vocabulary', 'grammar', 'pronunciation'];

export default function PlacementTest({ lang, onAttempt, onFinish, onClose }) {
  const stt = sttSupported();
  const [stage, setStage] = useState('intro');
  const [pl, setPl] = useState(null);
  const [result, setResult] = useState(null);
  const item = useMemo(() => (pl ? nextPlacementItem(pl) : null), [pl]);
  const prog = pl ? placementProgress(pl) : null;

  const start = (withSpeaking) => { setPl(createPlacement({ withSpeaking: withSpeaking && stt })); setStage('test'); };
  const finish = (p) => { setResult(finishPlacement(p, todayKey())); setStage('result'); };

  if (stage === 'intro')
    return (
      <Sheet title="🧭 Kiểm tra trình độ" subtitle="Khoảng 10–15 phút · độ khó tự điều chỉnh" onClose={onClose}>
        <div className="space-y-2 text-sm">
          <p className="rounded-2xl bg-white p-3">Gồm 6 phần: <b>Nghe</b> (không có chữ, nghe tối đa 2 lần), <b>Từ vựng</b>, <b>Ngữ pháp</b>, <b>Đọc</b>, <b>Viết</b> (sắp xếp / hoàn thành câu) và <b>Nói</b> (trả lời câu hỏi bằng micro).</p>
          <p className="rounded-2xl bg-white p-3">Câu đúng → câu sau khó hơn; câu sai → dễ hơn. Không cần lo lắng – đây chỉ là <b>ước tính</b> để chọn bài phù hợp. Đề hiện đo được từ A1 đến B1.</p>
          <p className="rounded-2xl bg-amber-50 p-3"><b>Phần Nói:</b> app dùng nhận diện giọng nói của trình duyệt để chuyển lời bạn thành chữ, rồi chấm <i>nội dung</i> câu trả lời. App không lưu bản ghi âm và chưa chấm phát âm.{!stt && ' Trình duyệt này không hỗ trợ nhận diện giọng nói nên phần Nói sẽ để “Chưa đánh giá”.'}</p>
        </div>
        <div className="mt-4 space-y-2">
          {stt && <button className="btn-green w-full" onClick={() => start(true)}>Bắt đầu – có phần Nói (dùng micro)</button>}
          <button className={`${stt ? 'btn-cream' : 'btn-green'} w-full`} onClick={() => start(false)}>Bắt đầu – bỏ qua phần Nói</button>
        </div>
      </Sheet>
    );

  if (stage === 'test' && item) {
    const sec = prog.section;
    return (
      <Sheet title={`${SKILL_ICON[sec.skill]} Phần ${prog.secIndex + 1}/${prog.secTotal}: ${sec.vi}`} subtitle={`Câu ${prog.answered + 1}/${prog.total} · không có đáp án trong lúc làm`} onClose={onClose}>
        <div className="mb-3 h-2 overflow-hidden rounded-full bg-[#ecdcbc]"><div className="h-full bg-sky-500 transition-all" style={{ width: `${(prog.answered / prog.total) * 100}%` }} /></div>
        <ExerciseItem
          key={item.id} item={item} mode="assessment" reveal={false} lang={lang} rate={1}
          micOnly={sec.skill === 'speaking'}
          onSkipSection={() => { const next = answerPlacement(pl, item, { score: 0, correct: false, skipped: true, skipSection: true }); nextPlacementItem(next) ? setPl(next) : finish(next); }}
          onDone={(raw) => {
            const skipped = sec.skill === 'speaking' && raw.input !== 'voice';
            onAttempt(item, raw);
            const next = answerPlacement(pl, item, { score: raw.score, correct: raw.correct, tags: raw.tags, skipped });
            if (nextPlacementItem(next)) setPl(next); else finish(next);
          }}
        />
      </Sheet>
    );
  }

  if (stage === 'test' && !item && pl) return <Sheet title="Hoàn thành" onClose={onClose}><button className="btn-green w-full" onClick={() => finish(pl)}>Xem kết quả</button></Sheet>;
  if (!result) return null;

  const r = result;
  return (
    <Sheet title="📊 Kết quả ước tính" subtitle="Không phải chứng chỉ tiếng Anh chính thức" onClose={() => onFinish(r)}>
      <div className="card p-4 text-center">
        <p className="text-xs font-bold uppercase opacity-60">Trình độ tổng quát (ước tính)</p>
        <p className="text-4xl font-extrabold">{r.band || 'Chưa đủ dữ liệu'}</p>
        {r.band && <p className="font-bold">{BAND_INFO[r.band].vi} · {BAND_INFO[r.band].en} · {r.label}</p>}
        <p className="mt-1 text-sm">Mức tin cậy: <b>{CONFIDENCE_VI[r.overallConfidence]}</b></p>
        {r.note && <p className="mt-1 text-xs opacity-70">{r.note}</p>}
      </div>
      <div className="mt-3 space-y-1.5">
        {ORDER.map((k) => {
          const v = r.skills[k];
          return (
            <div key={k} className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-sm">
              <span>{SKILL_ICON[k]} {SKILL_VI[k]}</span>
              <span className="text-right font-bold">
                {v?.assessed ? `${v.label} · tin cậy ${CONFIDENCE_VI[v.confidence].toLowerCase()}` : k === 'pronunciation' ? 'Chưa đánh giá (cần dịch vụ chấm phát âm)' : v?.reason === 'skipped' ? 'Chưa đánh giá' : 'Chưa đủ dữ liệu'}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-2xl bg-leaf-300/40 p-3"><b>Điểm mạnh</b><p>{r.strengths.length ? r.strengths.join(', ') : 'Chưa thấy chênh lệch rõ'}</p></div>
        <div className="rounded-2xl bg-orange-100 p-3"><b>Cần cải thiện</b><p>{[...r.weaknesses, ...r.weakTags].join(', ') || 'Chưa thấy chênh lệch rõ'}</p></div>
      </div>
      {r.goal && <p className="mt-3 rounded-2xl bg-white p-3 text-sm"><b>🎯 Mục tiêu tiếp theo:</b> {r.goal}</p>}
      <div className="mt-3 rounded-2xl bg-white p-3">
        <p className="font-extrabold">🗓️ Lộ trình 7 ngày đầu</p>
        <ol className="mt-1 space-y-1 text-sm">
          {r.plan7.map((d) => <li key={d.day}><b>Ngày {d.day}:</b> {d.themeVi}</li>)}
        </ol>
        <p className="mt-1 text-xs opacity-70">{r.plan7[0]?.focus}. Kết quả sẽ được điều chỉnh dần qua các bài học và checkpoint.</p>
      </div>
      <button className="btn-green mt-4 w-full text-lg" onClick={() => onFinish(r)}>Bắt đầu học ▶</button>
    </Sheet>
  );
}
