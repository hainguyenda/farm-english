import { useState } from 'react';
import Sheet from './Sheet.jsx';
import AIFeedback from './AIFeedback.jsx';
import { speakLines } from '../lib/speech.js';
import { hasAI, gradeWriting } from '../lib/ai.js';
import { sfx } from '../lib/sfx.js';

// VIẾT: Nhật ký nông trại. Viết 1–3 câu, bắt buộc dùng từ vựng của ngày.
export default function WritingModal({ item, lang, ai, level, done, onComplete, onClose }) {
  const [text, setText] = useState('');
  const [checked, setChecked] = useState(null);
  const [fb, setFb] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [showSample, setShowSample] = useState(false);

  const check = () => {
    const t = text.trim();
    const lower = t.toLowerCase();
    const sentences = t.split(/[.!?]+/).map((x) => x.trim()).filter(Boolean);
    const wordCount = t.split(/\s+/).filter(Boolean).length;
    const items = [
      ...item.words.map((w) => ({ label: `Dùng từ “${w.w}”`, ok: w.match.some((m) => lower.includes(m)) })),
      { label: 'Từ 1 đến 3 câu', ok: sentences.length >= 1 && sentences.length <= 3 },
      { label: 'Ít nhất 8 từ', ok: wordCount >= 8 },
      { label: 'Viết hoa chữ đầu câu', ok: sentences.every((s) => /^[A-Z0-9"'“]/.test(s)) },
      { label: 'Có dấu chấm cuối câu', ok: /[.!?]["”']?$/.test(t) },
    ];
    const pass = items.every((x) => x.ok);
    setChecked({ items, pass });
    sfx(pass ? 'success' : 'fail');
  };

  const askAI = async () => {
    setBusy(true); setErr('');
    try { setFb(await gradeWriting(ai, { text: text.trim(), prompt: item.promptEn || item.prompt, words: item.words.map((w) => w.w), level })); }
    catch (e) { setErr(e.message); }
    setBusy(false);
  };

  return (
    <Sheet title="📔 Nhật ký nông trại – Viết" subtitle="Viết 1–3 câu ngắn, dùng từ vựng hôm nay" onClose={onClose}>
      <div className="card p-3">
        <p className="font-extrabold">{item.prompt}</p>
        {item.promptEn && <p className="text-sm italic opacity-70">{item.promptEn}</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          {item.words.map((w) => (
            <button key={w.w} onClick={() => speakLines([{ s: 'A', t: w.w }], { lang, rate: 0.9 })} className="min-h-[36px] rounded-full border-2 border-[#5a3a1e] bg-[#ffd95a] px-3 text-sm font-bold">🔊 {w.w}</button>
          ))}
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => { setText(e.target.value); setChecked(null); setFb(null); }}
        rows={4}
        placeholder="Write here..."
        className="mt-3 w-full rounded-2xl border-2 border-[#e7d3ad] bg-white p-3 text-base outline-none focus:border-leaf-500"
        autoCapitalize="sentences"
      />

      <div className="flex gap-2">
        <button className="btn-green flex-1" disabled={!text.trim()} onClick={check}>Kiểm tra</button>
        {hasAI(ai) && <button className="btn flex-1 bg-violet-500 text-sm text-white disabled:opacity-60" disabled={!text.trim() || busy} onClick={askAI}>{busy ? 'AI đang chấm...' : '✨ AI sửa lỗi'}</button>}
      </div>
      {err && <p className="mt-2 text-sm text-red-600">{err}</p>}

      {checked && (
        <ul className="pop mt-3 space-y-1 rounded-2xl bg-white p-3 text-sm">
          {checked.items.map((x) => <li key={x.label} className={x.ok ? 'text-leaf-700' : 'text-red-600'}>{x.ok ? '✅' : '❌'} {x.label}</li>)}
        </ul>
      )}
      <div className="mt-3"><AIFeedback fb={fb} /></div>

      <button className="mt-3 w-full py-2 text-sm underline opacity-70" onClick={() => setShowSample((v) => !v)}>{showSample ? 'Ẩn bài mẫu' : 'Xem bài mẫu'}</button>
      {showSample && (
        <p className="rounded-2xl bg-white p-3 text-sm italic">
          {item.sample} <button className="not-italic underline" onClick={() => speakLines([{ s: 'B', t: item.sample }], { lang })}>🔊</button>
        </p>
      )}

      {checked?.pass && (
        done
          ? <p className="pop mt-3 rounded-2xl bg-leaf-300/50 p-3 text-center font-bold">Hôm nay bạn đã nhận thưởng Nhật ký rồi. Viết thêm để luyện tập nhé!</p>
          : <button className="btn-orange pop mt-3 w-full text-lg" onClick={onComplete}>Nhận 30 vàng 🪙 (mua đồ trang trí)</button>
      )}
    </Sheet>
  );
}
