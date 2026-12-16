import { useEffect, useState } from 'react';
import Sheet from './Sheet.jsx';
import SpeedToggle from './SpeedToggle.jsx';
import SpeakInput from './SpeakInput.jsx';
import { Sprite, SPRITES } from './Pixel.jsx';
import { speakLines, stopSpeaking } from '../lib/speech.js';
import { tokens } from '../lib/score.js';
import { Coin, Speaker } from './Icons.jsx';
import { sfx } from '../lib/sfx.js';
import { CROPS, REWARDS } from '../lib/game.js';
import { hasAI, gradeSpeaking } from '../lib/ai.js';
import AIFeedback from './AIFeedback.jsx';

// NÓI (Phản xạ) -> bán nông sản cho bà Rosie lấy vàng.
export default function ReflexModal({ item, sellCrop, lang, rate, onRate, forceTyping, ai, level, onDone, onClose }) {
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(false);
  const [showQ, setShowQ] = useState(false);
  const [showFrame, setShowFrame] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [fb, setFb] = useState(null);
  const [busy, setBusy] = useState(false);
  const [aiErr, setAiErr] = useState('');

  const askAI = async () => {
    setBusy(true); setAiErr('');
    try { setFb(await gradeSpeaking(ai, { question: item.q, answer: answer.text, level })); }
    catch (e) { setAiErr(e.message); }
    setBusy(false);
  };

  useEffect(() => () => stopSpeaking(), []);

  const play = async (text = item.q, speaker = 'A') => {
    setPlaying(true);
    try { await speakLines([{ s: speaker, t: text }], { lang, rate }); } catch { /* ignore */ }
    setPlaying(false);
    setPlayed(true);
  };

  const evaluate = (text) => {
    const words = tokens(text);
    const englishish = /[a-z]/i.test(text) && !/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text);
    if (!englishish) { setFeedback('Hãy trả lời bằng tiếng Anh nhé!'); sfx('fail'); return; }
    if (words.length < 3) { setFeedback(`“${text}” hơi ngắn. Thử nói một câu đầy đủ (≥ 4 từ), dùng khung câu gợi ý.`); sfx('fail'); return; }
    setFeedback('');
    setAnswer({ text, full: words.length >= 4 });
    sfx('coin');
  };

  const price = sellCrop ? CROPS[sellCrop].sellPrice : 0;
  const tip = answer?.full ? REWARDS.reflexTip : 0;

  return (
    <Sheet title="🧺 Bán hàng cho bà Rosie" subtitle="Nghe câu hỏi và trả lời bằng giọng nói" onClose={onClose}>
      <div className="flex items-end gap-3">
        <div className="h-24 w-[68px] shrink-0"><Sprite rows={SPRITES.vendor} className="bob h-full w-full" /></div>
        <div className="card relative flex-1 p-3">
          <div className="absolute -left-3 bottom-5 h-0 w-0 border-y-8 border-r-[12px] border-y-transparent border-r-[#e7d3ad]" />
          {showQ || answer ? <p className="text-lg font-bold">{item.q}</p> : <p className="italic opacity-60">(Câu hỏi đang ẩn – hãy nghe!)</p>}
          {(showQ || answer) && <p className="text-sm opacity-70">{item.vi}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button onClick={() => play()} disabled={playing} className={`btn-blue flex items-center gap-1 text-sm ${playing ? 'animate-pulse' : ''}`}><Speaker s={20} /> {played ? 'Nghe lại' : 'Nghe'}</button>
            <SpeedToggle rate={rate} onChange={onRate} />
          </div>
        </div>
      </div>

      <p className="mt-3 rounded-xl bg-white p-2 text-center text-sm">
        {sellCrop ? <>Bà Rosie muốn mua <b>1 {CROPS[sellCrop].name}</b> giá <b>{price}</b> vàng</> : <>Bạn chưa có nông sản – vẫn luyện nói để nhận <b>2</b> vàng tiền tip</>}
      </p>

      {!answer && (
        <div className="mt-3 space-y-3">
          <div className="flex gap-2">
            <button className="btn-cream flex-1 text-sm" onClick={() => setShowQ((v) => !v)}>{showQ ? 'Ẩn câu hỏi' : 'Hiện câu hỏi'}</button>
            <button className="btn-cream flex-1 text-sm" onClick={() => setShowFrame((v) => !v)}>💡 Gợi ý khung câu</button>
          </div>
          {showFrame && <p className="pop rounded-2xl bg-amber-100 p-3 text-center font-bold">{item.frame}</p>}
          {feedback && <p className="rounded-xl bg-red-100 p-2 text-center text-sm text-red-700">{feedback}</p>}
          <SpeakInput lang={lang} forceTyping={forceTyping} onSubmit={evaluate} placeholder="Gõ câu trả lời của bạn..." />
        </div>
      )}

      {answer && (
        <div className="pop mt-3 space-y-3">
          <div className="rounded-2xl bg-leaf-300/40 p-3">
            <p className="text-sm font-bold">Bạn nói:</p>
            <p className="italic">“{answer.text}”</p>
            <p className="mt-2 text-sm font-bold">Câu mẫu tự nhiên:</p>
            <p>{item.sample}</p>
            <button className="mt-1 text-sm underline" onClick={() => play(item.sample, 'B')}>🔊 Nghe câu mẫu</button>
          </div>
          {hasAI(ai) && !fb && (
            <button className="w-full rounded-2xl bg-violet-500 py-3 font-bold text-white disabled:opacity-60" disabled={busy} onClick={askAI}>{busy ? 'AI đang chấm...' : '✨ AI sửa lỗi câu của bạn'}</button>
          )}
          {aiErr && <p className="text-sm text-red-600">{aiErr}</p>}
          <AIFeedback fb={fb} />
          <button className="btn-orange flex w-full items-center justify-center gap-2 text-lg" onClick={() => onDone({ gold: sellCrop ? price + tip : 2 + tip, sold: sellCrop })}>
            {sellCrop ? 'Bán & nhận' : 'Nhận'} {sellCrop ? price + tip : 2 + tip} <Coin s={22} />
          </button>
          {tip > 0 && <p className="text-center text-xs opacity-70">Bao gồm {tip} vàng tip vì trả lời câu đầy đủ</p>}
        </div>
      )}
    </Sheet>
  );
}
