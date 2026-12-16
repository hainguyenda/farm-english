import { useEffect, useMemo, useState } from 'react';
import Sheet from './Sheet.jsx';
import { speakLines, stopSpeaking } from '../lib/speech.js';
import { hasAI, defineWord } from '../lib/ai.js';
import { Speaker } from './Icons.jsx';
import { sfx } from '../lib/sfx.js';

const clean = (w) => w.toLowerCase().replace(/[’‘]/g, "'").replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');

// ĐỌC: Bảng tin. Chạm từ bất kỳ để xem nghĩa & lưu vào Kho từ. Trả lời 2 câu hỏi để nhận hạt hiếm.
export default function ReadingModal({ item, lang, rate, ai, savedWords, done, onSaveWord, onComplete, onClose }) {
  const [picked, setPicked] = useState(null); // { word, sentence, entries:[{k,v}] }
  const [aiDef, setAiDef] = useState(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState('');
  const [answers, setAnswers] = useState({}); // qi -> { tried:[], ok }
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  const sentences = useMemo(() => item.text.match(/[^.!?]+[.!?]*/g) || [item.text], [item.text]);
  const glossKeys = useMemo(() => Object.keys(item.gloss || {}), [item.gloss]);
  const lowerText = item.text.toLowerCase().replace(/[’‘]/g, "'");

  const tapWord = (raw, sentence) => {
    const w = clean(raw);
    if (!w) return;
    sfx('tap');
    // nghĩa của chính từ + các cụm từ trong bài có chứa từ này
    const entries = glossKeys
      .filter((k) => k === w || (k.includes(' ') && k.split(' ').includes(w) && lowerText.includes(k)))
      .sort((a, b) => b.length - a.length)
      .map((k) => ({ k, v: item.gloss[k] }));
    setPicked({ word: w, sentence: sentence.trim(), entries });
    setAiDef(null);
    setAiErr('');
    speakLines([{ s: 'A', t: w }], { lang, rate: 0.9 });
  };

  const askAI = async () => {
    setAiBusy(true); setAiErr('');
    try { setAiDef(await defineWord(ai, { word: picked.word, sentence: picked.sentence })); }
    catch (e) { setAiErr(e.message); }
    setAiBusy(false);
  };

  const save = (entry) => {
    onSaveWord(entry);
    sfx('coin');
  };

  const pick = (qi, oi) => {
    const a = answers[qi] || { tried: [] };
    if (a.ok) return;
    const ok = oi === item.questions[qi].answer;
    sfx(ok ? 'success' : 'fail');
    setAnswers({ ...answers, [qi]: { tried: [...a.tried, oi], ok } });
  };

  const allOk = item.questions.every((_, qi) => answers[qi]?.ok);

  const play = async () => {
    setPlaying(true);
    try { await speakLines([{ s: 'A', t: item.text }], { lang, rate }); } catch { /* ignore */ }
    setPlaying(false);
  };

  return (
    <Sheet title="📰 Bảng tin – Đọc hiểu" subtitle="Chạm vào từ bất kỳ để xem nghĩa & lưu vào Kho từ" onClose={onClose}>
      <div className="border-4 border-[#5a3a1e] bg-[#fffaf0] p-3 shadow-[3px_3px_0_rgba(0,0,0,.2)]">
        <div className="mb-1 flex items-center justify-between gap-2">
          <b>{item.title}</b>
          <button onClick={play} disabled={playing} className={`flex min-h-[36px] items-center gap-1 rounded-xl bg-sky-500 px-2 text-xs font-bold text-white ${playing ? 'animate-pulse' : ''}`}><Speaker s={16} /> Nghe</button>
        </div>
        <p className="text-[17px] leading-relaxed">
          {sentences.map((sent, si) => sent.split(/(\s+)/).map((tok, ti) => (
            /\s+/.test(tok) || !tok ? tok : (
              <span
                key={`${si}-${ti}`}
                onClick={() => tapWord(tok, sent)}
                className={`cursor-pointer rounded px-[1px] active:bg-yellow-200 ${picked && clean(tok) === picked.word ? 'bg-yellow-200' : ''} ${savedWords.has(clean(tok)) ? 'underline decoration-leaf-500 decoration-2' : ''}`}
              >
                {tok}
              </span>
            )
          )))}
        </p>
      </div>

      {picked && (
        <div className="pop mt-3 rounded-2xl border-2 border-[#e7d3ad] bg-white p-3">
          <div className="flex items-center justify-between">
            <b className="text-lg">{picked.word}</b>
            <button className="text-sm underline" onClick={() => speakLines([{ s: 'A', t: picked.word }], { lang, rate: 0.9 })}>🔊 Nghe</button>
          </div>
          {picked.entries.length ? picked.entries.map((e) => (
            <div key={e.k} className="mt-1 flex items-center justify-between gap-2 border-t pt-1">
              <span><b>{e.k}</b>: {e.v}</span>
              <button className="min-h-[36px] shrink-0 rounded-xl bg-leaf-500 px-2 text-xs font-bold text-white disabled:opacity-40" disabled={savedWords.has(e.k)}
                onClick={() => save({ w: e.k, ipa: '', pos: '', vi: e.v, ex: picked.sentence, exVi: '' })}>
                {savedWords.has(e.k) ? 'Đã lưu ✓' : '+ Lưu'}
              </button>
            </div>
          )) : <p className="mt-1 text-sm opacity-70">Chưa có nghĩa sẵn cho từ này.</p>}
          {hasAI(ai) && !aiDef && (
            <button className="mt-2 w-full rounded-xl bg-violet-500 py-2 text-sm font-bold text-white disabled:opacity-60" disabled={aiBusy} onClick={askAI}>
              {aiBusy ? 'Đang tra...' : '✨ Tra nghĩa chi tiết bằng AI'}
            </button>
          )}
          {aiErr && <p className="mt-1 text-xs text-red-600">{aiErr}</p>}
          {aiDef && (
            <div className="mt-2 rounded-xl bg-violet-50 p-2 text-sm">
              <p><b>{aiDef.w}</b> <span className="opacity-60">{aiDef.ipa} · {aiDef.pos}</span></p>
              <p className="font-bold text-leaf-700">{aiDef.vi}</p>
              <p className="italic">{aiDef.ex}</p>
              <button className="mt-1 min-h-[36px] rounded-xl bg-leaf-500 px-3 text-xs font-bold text-white disabled:opacity-40" disabled={savedWords.has((aiDef.w || '').toLowerCase())} onClick={() => save({ ...aiDef, w: (aiDef.w || picked.word).toLowerCase() })}>
                {savedWords.has((aiDef.w || '').toLowerCase()) ? 'Đã lưu ✓' : '+ Lưu vào Kho từ'}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 space-y-4">
        {item.questions.map((q, qi) => {
          const a = answers[qi] || { tried: [] };
          return (
            <div key={qi}>
              <p className="mb-1 font-extrabold">{qi + 1}. {q.q}</p>
              <div className="space-y-1.5">
                {q.options.map((o, oi) => {
                  const right = a.ok && oi === q.answer;
                  const wrong = a.tried.includes(oi) && oi !== q.answer;
                  return (
                    <button key={oi} onClick={() => pick(qi, oi)} className={`btn w-full text-left text-base ${right ? 'bg-leaf-500 text-white' : wrong ? 'bg-red-200 text-red-800 line-through' : 'border-2 border-[#e7d3ad] bg-white'}`}>{o}</button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {allOk && (
        done ? (
          <p className="pop mt-4 rounded-2xl bg-leaf-300/50 p-3 text-center font-bold">Hôm nay bạn đã nhận thưởng Bảng tin rồi. Đọc lại để ôn tập nhé!</p>
        ) : (
          <button className="btn-green pop mt-4 w-full text-lg" onClick={onComplete}>Nhận 1 hạt Hướng dương 🌻 + 10 vàng</button>
        )
      )}
    </Sheet>
  );
}
