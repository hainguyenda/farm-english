import { useEffect, useState } from 'react';
import Sheet from './Sheet.jsx';
import SpeedToggle from './SpeedToggle.jsx';
import SpeakInput from './SpeakInput.jsx';
import { speakLines, stopSpeaking } from '../lib/speech.js';
import { compareSpeech } from '../lib/score.js';
import { Speaker } from './Icons.jsx';
import { sfx } from '../lib/sfx.js';
import { CROPS, REWARDS } from '../lib/game.js';

// NÓI (Shadowing) -> Thu hoạch. >= 75% là thu hoạch thành công.
export default function ShadowingModal({ item, crop, lang, rate, onRate, forceTyping, onPass, onClose }) {
  const [result, setResult] = useState(null);
  const [heard, setHeard] = useState('');
  const [playing, setPlaying] = useState(false);
  const [showVi, setShowVi] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  const play = async (r = rate) => {
    setPlaying(true);
    try { await speakLines([{ s: 'A', t: item.t }], { lang, rate: r }); } catch { /* ignore */ }
    setPlaying(false);
  };

  const grade = (text) => {
    const res = compareSpeech(item.t, text);
    setHeard(text);
    setResult(res);
    if (res.score >= REWARDS.shadowPass) sfx('success');
    else sfx('fail');
  };

  const selfGrade = () => {
    setHeard('(tự chấm)');
    setResult({ words: item.t.split(' ').map((t) => ({ text: t, ok: true })), score: 0.8, self: true });
    sfx('success');
  };

  const pct = result ? Math.round(result.score * 100) : 0;
  const passed = result && result.score >= REWARDS.shadowPass;

  return (
    <Sheet title={`🎤 Thu hoạch ${CROPS[crop]?.name || ''}`} subtitle="Nghe câu mẫu rồi nhấn giữ Mic đọc lại (≥ 75% để thu hoạch)" onClose={onClose}>
      <div className="card p-4">
        <p className="text-center text-xl font-extrabold leading-snug">
          {result
            ? result.words.map((w, i) => (
                <span key={i} className={w.ok ? 'text-leaf-700' : 'text-red-600 underline decoration-wavy'}>{w.text} </span>
              ))
            : item.t}
        </p>
        <button className="mx-auto mt-1 block text-sm underline opacity-70" onClick={() => setShowVi((v) => !v)}>{showVi ? item.vi : 'Xem nghĩa'}</button>
        <div className="mt-3 flex items-center justify-center gap-3">
          <button onClick={() => play()} disabled={playing} className={`btn-blue flex items-center gap-2 ${playing ? 'animate-pulse' : ''}`}><Speaker s={22} /> Nghe mẫu</button>
          <SpeedToggle rate={rate} onChange={onRate} />
        </div>
      </div>

      {result && (
        <div className={`pop mt-4 rounded-2xl p-3 text-center ${passed ? 'bg-leaf-300/50' : 'bg-red-100'}`}>
          <div className="text-3xl font-extrabold">{pct}%</div>
          {!result.self && <p className="text-[11px] opacity-70">Tỷ lệ từ máy nhận ra – không phải điểm phát âm</p>}
          {heard && !result.self && <p className="text-sm italic opacity-75">Bạn nói: “{heard}”</p>}
          <p className="font-bold">{passed ? 'Tuyệt vời! Thu hoạch thành công 🎉' : 'Gần được rồi! Nghe lại từ màu đỏ và thử lần nữa.'}</p>
        </div>
      )}

      <div className="mt-4">
        {passed ? (
          <button className="btn-green w-full text-lg" onClick={() => onPass(result.score)}>Thu hoạch ngay! 🧺</button>
        ) : (
          <SpeakInput lang={lang} forceTyping={forceTyping} onSubmit={grade} onSelfGrade={selfGrade} placeholder="Gõ lại câu bạn vừa nói..." />
        )}
      </div>
    </Sheet>
  );
}
