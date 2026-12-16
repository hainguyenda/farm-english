import { useMemo, useState } from 'react';
import { speakLines } from '../../lib/speech.js';
import { compareSpeech } from '../../lib/score.js';
import { shuffleChoice } from '../../lib/util.js';
import SpeakInput from '../SpeakInput.jsx';
import { Speaker } from '../Icons.jsx';
import { sfx } from '../../lib/sfx.js';

// Học cụm từ mới: xem – nghe – nhớ lại ngay (active recall) rồi tạo thẻ SRS.
export function PhraseLearn({ phrase, siblings, lang, onDone }) {
  const [stage, setStage] = useState('learn');
  const [picked, setPicked] = useState(null);
  const quiz = useMemo(() => {
    const others = siblings.filter((p) => p.id !== phrase.id).slice(0, 2).map((p) => p.vi);
    return shuffleChoice([phrase.vi, ...others], 0, phrase.id);
  }, [phrase, siblings]);
  const say = () => speakLines([{ s: 'A', t: phrase.en }, ...(phrase.ex && phrase.ex !== phrase.en ? [{ s: 'B', t: phrase.ex }] : [])], { lang, rate: 0.95 });

  if (stage === 'learn')
    return (
      <div className="space-y-3">
        <div className="card p-4 text-center">
          <p className="text-xs font-bold uppercase opacity-60">Cụm từ dùng ngay</p>
          <p className="mt-1 text-2xl font-extrabold">{phrase.en}</p>
          <p className="mt-1 font-bold text-leaf-700">{phrase.vi}</p>
          {phrase.ex && phrase.ex !== phrase.en && <p className="mt-2 text-sm italic opacity-75">{phrase.ex}{phrase.exVi ? ` – ${phrase.exVi}` : ''}</p>}
          <button className="btn-blue mx-auto mt-3 flex items-center gap-2" onClick={say}><Speaker s={20} /> Nghe</button>
        </div>
        <p className="text-center text-sm opacity-70">Nghe và nói to theo 2–3 lần, rồi kiểm tra nhanh.</p>
        <button className="btn-green w-full" onClick={() => setStage('quiz')}>Tôi nhớ rồi → Kiểm tra</button>
      </div>
    );
  return (
    <div className="space-y-2">
      <p className="text-center text-sm opacity-70">Nghĩa của câu này là gì?</p>
      <button className="card flex w-full items-center justify-center gap-2 p-4 text-xl font-extrabold" onClick={say}><Speaker s={20} /> {phrase.en}</button>
      {quiz.options.map((o, i) => (
        <button key={i} disabled={picked != null} onClick={() => { setPicked(i); sfx(i === quiz.answer ? 'success' : 'fail'); }}
          className={`btn w-full text-left ${picked != null && i === quiz.answer ? 'bg-leaf-500 text-white' : picked === i ? 'bg-red-200' : 'border-2 border-[#e7d3ad] bg-white'}`}>{o}</button>
      ))}
      {picked != null && <button className="btn-green w-full" onClick={() => onDone({ correct: picked === quiz.answer })}>Lưu vào thẻ ghi nhớ ▶</button>}
    </div>
  );
}

// Ôn thẻ đến hạn: nhìn nghĩa tiếng Việt -> tự NÓI / GÕ câu tiếng Anh (nhớ chủ động), máy so khớp.
export function CardReview({ card, lang, forceTyping, onDone }) {
  const [res, setRes] = useState(null);
  const [meta, setMeta] = useState(null);
  const check = (t, m = {}) => {
    const r = compareSpeech(card.en, t);
    setRes({ ...r, text: t });
    setMeta(m);
    sfx(r.score >= 0.8 ? 'success' : 'fail');
  };
  const forgot = () => { setRes({ score: 0, words: card.en.split(' ').map((w) => ({ text: w, ok: false })), forgot: true }); setMeta({ input: 'self' }); };
  const correct = res && res.score >= 0.8;
  return (
    <div className="space-y-3">
      <div className="card p-4 text-center">
        <p className="text-xs font-bold uppercase opacity-60">Nói câu tiếng Anh có nghĩa</p>
        <p className="mt-1 text-xl font-extrabold text-leaf-700">{card.vi}</p>
      </div>
      {!res ? (
        <>
          <SpeakInput lang={lang} forceTyping={forceTyping} onSubmit={check} placeholder="Gõ câu tiếng Anh…" />
          <button className="w-full py-2 text-sm underline opacity-70" onClick={forgot}>Tôi không nhớ</button>
        </>
      ) : (
        <div className="pop space-y-2">
          <p className="card p-3 text-center text-lg font-bold">{res.words.map((w, i) => <span key={i} className={w.ok ? 'text-leaf-700' : 'text-red-600'}>{w.text} </span>)}</p>
          <p className={`rounded-xl p-2 text-center font-bold ${correct ? 'bg-leaf-300/50' : 'bg-amber-100'}`}>{res.forgot ? 'Không sao – thẻ này sẽ quay lại sớm.' : correct ? 'Nhớ tốt! Thẻ sẽ giãn lịch ôn.' : `Gần đúng (${Math.round(res.score * 100)}%) – thẻ sẽ quay lại sớm hơn.`}</p>
          <button className="btn-blue flex w-full items-center justify-center gap-2" onClick={() => speakLines([{ s: 'A', t: card.en }], { lang })}><Speaker s={18} /> Nghe câu đúng</button>
          <button className="btn-green w-full" onClick={() => onDone({ correct, score: res.score, partial: !correct && res.score >= 0.6, response: res.text, input: meta?.input || 'typed', speakSec: meta?.speakSec || 0 })}>Tiếp tục ▶</button>
        </div>
      )}
    </div>
  );
}
