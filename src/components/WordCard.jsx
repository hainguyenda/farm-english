import { useEffect } from 'react';
import { Sprite, CROP_SPRITE } from './Pixel.jsx';
import { speakLines, stopSpeaking } from '../lib/speech.js';
import { Speaker } from './Icons.jsx';

// Thẻ từ mới hiện ra sau khi thu hoạch thành công.
export default function WordCard({ word, crop, isNew, lang, onNotebook, onClose }) {
  useEffect(() => () => stopSpeaking(), []);
  const say = (t) => speakLines([{ s: 'A', t }], { lang, rate: 0.9 });
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/45 p-6" onClick={onClose}>
      <div className="pop relative w-full max-w-xs border-4 border-[#5a3a1e] bg-[#fff7e6] p-4 pt-6 text-center shadow-[6px_6px_0_rgba(0,0,0,.35)]" onClick={(e) => e.stopPropagation()}>
        {isNew && <span className="absolute -left-2 -top-3 rotate-[-6deg] border-2 border-[#5a3a1e] bg-[#ffd95a] px-2 text-xs font-extrabold">+1 Từ mới!</span>}
        <div className="relative mx-auto h-20 w-20">
          <div className="absolute inset-0 animate-[spin_8s_linear_infinite] rounded-full" style={{ background: 'repeating-conic-gradient(#ffe28a 0 15deg, transparent 15deg 30deg)' }} />
          <div className="absolute inset-3 grid place-items-center border-4 border-[#5a3a1e] bg-[#c98d5a]">
            <Sprite rows={CROP_SPRITE[crop]} className="h-10 w-10" />
          </div>
        </div>
        <span className="mt-1 inline-block border-2 border-[#5a3a1e] bg-[#e5483b] px-2 text-[11px] font-extrabold text-white">Thu hoạch</span>
        <div className="mt-2 flex items-center justify-center gap-2">
          <h3 className="text-3xl font-black">{word.w}</h3>
          <button aria-label="Nghe từ" onClick={() => say(word.w)} className="grid h-11 w-11 place-items-center border-2 border-[#1f5f9a] bg-sky-500 text-white active:translate-y-0.5"><Speaker s={22} /></button>
        </div>
        <p className="text-sm opacity-70">{word.ipa}</p>
        <span className="mt-1 inline-block border border-[#5a3a1e] bg-[#f1e2c4] px-2 text-xs font-bold">{word.pos}</span>
        <p className="mt-1 text-lg font-extrabold text-leaf-700">{word.vi}</p>
        <button onClick={() => say(word.ex)} className="mt-2 w-full border-2 border-dashed border-[#d9c39a] bg-white p-2 text-left text-sm active:bg-amber-50">
          <span className="italic">🔊 {word.ex}</span>
          <span className="block text-xs opacity-70">{word.exVi}</span>
        </button>
        <div className="mt-3 flex gap-2">
          <button className="btn-cream flex-1 text-sm" onClick={onNotebook}>📒 Kho từ</button>
          <button className="btn-green flex-1 text-sm" onClick={onClose}>Trồng tiếp</button>
        </div>
      </div>
    </div>
  );
}
