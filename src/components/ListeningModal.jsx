import { useEffect, useState } from 'react';
import Sheet from './Sheet.jsx';
import SpeedToggle from './SpeedToggle.jsx';
import { speakLines, stopSpeaking, ttsSupported } from '../lib/speech.js';
import { Drop, Speaker } from './Icons.jsx';
import { sfx } from '../lib/sfx.js';
import { REWARDS } from '../lib/game.js';

// NGHE -> nhận Nước. Mặc định ẩn chữ, chỉ hiện transcript + dịch sau khi đã nghe & trả lời.
export default function ListeningModal({ item, index, total, lang, rate, onRate, onReward, onNext, onClose }) {
  const [played, setPlayed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [activeLine, setActiveLine] = useState(-1);
  const [showText, setShowText] = useState(false);
  const [wrong, setWrong] = useState([]);
  const [solved, setSolved] = useState(null); // 'ok' | 'fail'
  const [shake, setShake] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  const play = async () => {
    setPlaying(true);
    try {
      await speakLines(item.lines, { lang, rate, onLine: setActiveLine });
    } catch { /* ignore */ }
    setPlaying(false);
    setActiveLine(-1);
    setPlayed((p) => p + 1);
  };

  const pick = (i) => {
    if (solved || wrong.includes(i)) return;
    if (i === item.answer) {
      const water = wrong.length === 0 ? REWARDS.listeningCorrect : REWARDS.listeningRetry;
      setSolved('ok');
      sfx('success');
      onReward(water);
    } else {
      const w = [...wrong, i];
      setWrong(w);
      sfx('fail');
      setShake(true);
      setTimeout(() => setShake(false), 650);
      if (w.length >= 2) { setSolved('fail'); setShowText(true); }
    }
  };

  return (
    <Sheet title="☁️ Mây mưa – Nghe hiểu" subtitle={`Bài ${index + 1}/${total} · Trả lời đúng để nhận nước`} onClose={onClose}>
      {!ttsSupported() && <p className="mb-2 rounded-xl bg-red-100 p-2 text-sm">Thiết bị không hỗ trợ đọc giọng nói.</p>}
      <div className="card flex flex-col items-center gap-3 p-4">
        <button onClick={play} disabled={playing} className={`grid h-24 w-24 place-items-center rounded-full bg-sky-500 text-white shadow-[0_6px_0_rgba(0,0,0,.2)] active:translate-y-1 active:shadow-none ${playing ? 'animate-pulse' : ''}`} aria-label="Nghe">
          <Speaker s={44} />
        </button>
        <p className="text-sm font-bold">{playing ? `Đang phát${item.lines.length > 1 ? ` (người ${activeLine + 1})` : ''}...` : played ? 'Nghe lại' : 'Bấm để nghe (chưa hiện chữ)'}</p>
        <SpeedToggle rate={rate} onChange={onRate} />
      </div>

      <div className={`mt-4 ${shake ? 'shake' : ''}`}>
        <p className="mb-2 text-lg font-extrabold">{item.q}</p>
        <div className="space-y-2">
          {item.options.map((o, i) => {
            const isAns = solved && i === item.answer;
            const isWrong = wrong.includes(i);
            return (
              <button
                key={i}
                disabled={!played}
                onClick={() => pick(i)}
                className={`btn w-full text-left text-base ${isAns ? 'bg-leaf-500 text-white' : isWrong ? 'bg-red-200 text-red-800 line-through' : 'bg-white border-2 border-[#e7d3ad]'} ${!played ? 'opacity-40' : ''}`}
              >
                {o}
              </button>
            );
          })}
        </div>
        {!played && <p className="mt-2 text-center text-xs opacity-60">Hãy nghe trước khi chọn đáp án</p>}
      </div>

      {solved && (
        <div className={`pop mt-4 rounded-2xl p-3 text-center font-bold ${solved === 'ok' ? 'bg-leaf-300/50' : 'bg-amber-100'}`}>
          {solved === 'ok' ? (
            <span className="inline-flex items-center gap-1">Chính xác! +{wrong.length === 0 ? REWARDS.listeningCorrect : REWARDS.listeningRetry} <Drop s={20} /></span>
          ) : 'Chưa đúng rồi – xem transcript và nghe lại nhé!'}
        </div>
      )}

      <div className="mt-4">
        <button className="btn-cream w-full" disabled={!played} onClick={() => setShowText((v) => !v)}>
          {showText ? 'Ẩn transcript' : 'Hiện transcript + dịch'}
        </button>
        {showText && (
          <div className="mt-3 space-y-2 rounded-2xl bg-white p-3">
            {item.lines.map((l, i) => (
              <p key={i} className={activeLine === i ? 'text-sky-600' : ''}>
                {item.lines.length > 1 && <b>{l.s}: </b>}{l.t}
              </p>
            ))}
            <p className="border-t pt-2 text-sm italic opacity-75">{item.vi}</p>
          </div>
        )}
      </div>

      {solved && <button className="btn-green mt-4 w-full" onClick={onNext}>Bài tiếp theo →</button>}
    </Sheet>
  );
}
