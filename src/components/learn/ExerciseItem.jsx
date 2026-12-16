import { useEffect, useMemo, useRef, useState } from 'react';
import { speakLines, stopSpeaking, ttsSupported } from '../../lib/speech.js';
import { gradeItem } from '../../engine/grading.js';
import { compareSpeech } from '../../lib/score.js';
import { shuffleChoice, shuffledIndexes } from '../../lib/util.js';
import SpeakInput from '../SpeakInput.jsx';
import { Speaker } from '../Icons.jsx';
import { Sprite, SPRITES } from '../Pixel.jsx';
import { sfx } from '../../lib/sfx.js';
import { tagVi } from '../../engine/mistakes.js';

// Trình chạy MỘT bài tập, dùng chung cho buổi học (practice), checkpoint và kiểm tra đầu vào (assessment).
// Ghi lại đầy đủ: số lần thử, số lần nghe lại, tốc độ, có dùng transcript / dịch / gợi ý, cách trả lời (giọng nói / gõ / tự chấm).

function useAudio(lines, { lang, rate }) {
  const [plays, setPlays] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [active, setActive] = useState(-1);
  const sec = useRef(0);
  const lastEnd = useRef(0);
  useEffect(() => () => stopSpeaking(), []);
  const play = async ({ r = rate, only } = {}) => {
    if (!lines?.length || playing) return;
    setPlaying(true);
    const t0 = Date.now();
    const seq = only != null ? [lines[only]] : lines;
    try { await speakLines(seq, { lang, rate: r, onLine: (i) => setActive(only ?? i) }); } catch { /* ignore */ }
    sec.current += (Date.now() - t0) / 1000;
    lastEnd.current = Date.now();
    setPlaying(false);
    setActive(-1);
    if (only == null) setPlays((p) => p + 1);
  };
  return { plays, playing, active, play, sec, lastEnd };
}

const Mark = ({ text, keyPhrase }) => {
  if (!keyPhrase) return text;
  const i = text.toLowerCase().indexOf(keyPhrase.toLowerCase());
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark className="rounded bg-yellow-200 px-0.5">{text.slice(i, i + keyPhrase.length)}</mark>{text.slice(i + keyPhrase.length)}</>;
};

function AudioPanel({ audio, lines, practice, answered, rate, onSlow, onSegment, segmented, maxPlays }) {
  const capped = maxPlays && audio.plays >= maxPlays;
  return (
    <div className="card flex flex-col items-center gap-2 p-3">
      {!ttsSupported() && <p className="rounded-xl bg-red-100 p-2 text-sm">Thiết bị không hỗ trợ đọc giọng nói – không thể làm bài nghe.</p>}
      <button
        onClick={() => audio.play()}
        disabled={audio.playing || capped}
        aria-label="Nghe"
        className={`grid h-20 w-20 place-items-center rounded-full bg-sky-500 text-white shadow-[0_6px_0_rgba(0,0,0,.2)] active:translate-y-1 active:shadow-none disabled:opacity-50 ${audio.playing ? 'animate-pulse' : ''}`}
      >
        <Speaker s={38} />
      </button>
      <p className="text-center text-sm font-bold">
        {audio.playing ? 'Đang phát…' : capped ? 'Đã hết lượt nghe' : audio.plays === 0 ? `Nghe lần 1 · ${rate}x · chưa hiện chữ` : `Nghe lại (đã nghe ${audio.plays} lần)`}
      </p>
      {practice && !answered && audio.plays >= 2 && (
        <div className="flex flex-wrap justify-center gap-2">
          <button className="btn-cream min-h-[40px] px-3 text-sm" onClick={() => { onSlow(); audio.play({ r: 0.75 }); }}>🐢 Nghe chậm 0.75x</button>
          {lines.length > 1 && <button className="btn-cream min-h-[40px] px-3 text-sm" onClick={onSegment}>✂️ Nghe từng câu</button>}
        </div>
      )}
      {practice && !answered && segmented && lines.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2">
          {lines.map((l, i) => <button key={i} className={`min-h-[40px] rounded-xl border-2 px-3 text-sm font-bold ${audio.active === i ? 'border-sky-500 bg-sky-100' : 'border-[#e7d3ad] bg-white'}`} onClick={() => audio.play({ only: i })}>Câu {i + 1}</button>)}
        </div>
      )}
      {practice && !answered && audio.plays >= 2 && <p className="text-[11px] opacity-60">Dùng nghe chậm / chia câu được ghi nhận là “có trợ giúp”.</p>}
    </div>
  );
}

function Transcript({ item, audio, lang, onTranslate }) {
  const [vi, setVi] = useState(false);
  const [shadow, setShadow] = useState(null);
  const lines = item.audio?.lines || [];
  return (
    <div className="mt-3 rounded-2xl bg-white p-3">
      <p className="mb-1 text-xs font-bold opacity-60">Transcript – chạm 🔊 để nghe lại từng câu</p>
      {lines.map((l, i) => (
        <div key={i} className={`flex items-start gap-2 py-1 ${audio.active === i ? 'text-sky-700' : ''}`}>
          <button aria-label={`Nghe câu ${i + 1}`} className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-sky-100 active:scale-90" onClick={() => audio.play({ only: i })}><Speaker s={16} /></button>
          <p className="flex-1">{lines.length > 1 && <b>{l.s}: </b>}<Mark text={l.t} keyPhrase={item.keyPhrase} /></p>
          <button className="shrink-0 rounded-lg bg-[#f1e2c4] px-2 py-1 text-xs font-bold" onClick={() => setShadow(shadow === i ? null : i)}>🎤</button>
        </div>
      ))}
      {shadow != null && <MiniShadow text={lines[shadow].t} lang={lang} />}
      {item.translation && (
        <button className="mt-1 text-sm underline opacity-70" onClick={() => { setVi((v) => !v); onTranslate?.(); }}>{vi ? item.translation : 'Xem bản dịch'}</button>
      )}
    </div>
  );
}

// Luyện Shadowing nhanh một câu ngay trong phần giải thích (không tính điểm).
function MiniShadow({ text, lang }) {
  const [res, setRes] = useState(null);
  return (
    <div className="mt-2 rounded-xl border-2 border-dashed border-[#e7d3ad] p-2">
      <p className="text-center text-sm font-bold">Shadowing: nghe rồi nói đuổi theo</p>
      {res && (
        <p className="my-1 text-center font-bold">
          {res.words.map((w, i) => <span key={i} className={w.ok ? 'text-leaf-700' : 'text-red-600 underline decoration-wavy'}>{w.text} </span>)}
          <span className="block text-xs font-normal opacity-70">Máy nhận ra {Math.round(res.score * 100)}% số từ – đây không phải điểm phát âm.</span>
        </p>
      )}
      <SpeakInput lang={lang} onSubmit={(t) => setRes(compareSpeech(text, t))} placeholder="Gõ lại câu bạn vừa nói..." />
    </div>
  );
}

function Passage({ item, onGloss }) {
  const [shown, setShown] = useState(null);
  const gloss = item.gloss || {};
  const parts = useMemo(() => {
    const words = item.passage.split(/\s+/);
    const clean = (w) => w.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9'.-]/g, '').replace(/[.]+$/, '');
    const out = [];
    for (let i = 0; i < words.length;) {
      let taken = 0;
      for (const n of [3, 2, 1]) {
        if (i + n > words.length) continue;
        const key = words.slice(i, i + n).map(clean).join(' ');
        if (gloss[key]) { out.push({ text: words.slice(i, i + n).join(' '), key }); taken = n; break; }
      }
      if (!taken) { out.push({ text: words[i] }); taken = 1; }
      i += taken;
    }
    return out;
  }, [item.passage, gloss]);
  return (
    <div className="card p-3">
      {item.title && <p className="mb-1 text-sm font-extrabold">{item.title}</p>}
      <p className="leading-relaxed">
        {parts.map((p, i) => (p.key
          ? <button key={i} className="mr-1 inline border-b-2 border-dotted border-leaf-500 text-left" onClick={() => { setShown(p.key); onGloss(); }}>{p.text}</button>
          : <span key={i}>{p.text} </span>))}
      </p>
      {shown && <p className="mt-2 rounded-xl bg-leaf-300/40 p-2 text-sm"><b>{shown}</b>: {gloss[shown]} <span className="text-xs opacity-60">(tra nghĩa = có trợ giúp)</span></p>}
      <p className="mt-1 text-[11px] opacity-60">Từ gạch chấm có thể chạm để xem nghĩa.</p>
    </div>
  );
}

export default function ExerciseItem({ item, mode = 'practice', reveal = true, lang = 'en-US', rate = 1, forceTyping = false, micOnly = false, onDone, onSkipSection }) {
  const practice = mode === 'practice';
  const type = item.exerciseType;
  const audio = useAudio(item.audio?.lines, { lang, rate });
  const startedAt = useRef(Date.now());
  const latency = useRef(null);
  const [flags, setFlags] = useState({ slow: false, segmented: false, usedTranscript: false, usedTranslation: false, usedHint: false });
  const flag = (k) => setFlags((f) => (f[k] ? f : { ...f, [k]: true }));
  const [tries, setTries] = useState(0);
  const [retryMsg, setRetryMsg] = useState('');
  const [final, setFinal] = useState(null); // { res, meta }
  const [wrongPicks, setWrongPicks] = useState([]);
  const [text, setText] = useState('');
  const [picked, setPicked] = useState([]); // build_sentence
  const [answers, setAnswers] = useState({}); // read_choose
  const [showQ, setShowQ] = useState(false);
  const [showFrame, setShowFrame] = useState(false);
  const [showText, setShowText] = useState(type === 'listen_repeat');
  const [lastSpoken, setLastSpoken] = useState(null);

  const isAudio = !!item.audio;
  const needsListen = ['listen_choose', 'dictation', 'fill_blank'].includes(type);
  const canAnswer = !needsListen || audio.plays > 0;

  const choice = useMemo(() => (item.options ? shuffleChoice(item.options, item.answer, item.id) : null), [item]);
  const tileOrder = useMemo(() => {
    if (!item.tiles) return [];
    let o = shuffledIndexes(item.tiles.length, item.id + 't');
    if (o.every((v, i) => v === i) && o.length > 1) o = [...o.slice(1), o[0]];
    return o;
  }, [item]);

  const send = (res, meta) => {
    onDone({
      score: res.score, correct: res.correct, tries: meta.tries, replays: meta.replays ?? Math.max(0, audio.plays - 1), rate,
      ...flags, input: meta.input || 'tap', latencyMs: meta.latencyMs ?? null, durationMs: Date.now() - startedAt.current,
      audioSec: +audio.sec.current.toFixed(1), speakSec: +(meta.speakSec || 0).toFixed(1), tags: res.tags || [],
      issues: (res.issues || []).map((i) => ({ tag: i.tag, said: i.said, right: i.right })),
      response: meta.response, wrongText: meta.wrongText, rightText: meta.rightText, canDoId: item.canDoId, skipped: !!meta.skipped,
    });
  };

  const finalize = (res, meta) => {
    const m = { ...meta, replays: Math.max(0, audio.plays - 1) };
    stopSpeaking();
    sfx(res.correct ? 'success' : 'fail');
    if (!practice && !reveal) { send(res, m); return; }
    setFinal({ res, meta: m });
  };

  // Lần sai đầu tiên ở chế độ luyện tập: cho thử lại một lần.
  const failOnce = (msg) => {
    if (practice && tries === 0) { setTries(1); setRetryMsg(msg); sfx('fail'); return true; }
    return false;
  };

  // ----- handlers -----
  const pickOption = (displayIdx) => {
    if (final || !canAnswer) return;
    const orig = choice.order[displayIdx];
    const res = gradeItem(item, orig);
    if (!res.correct) {
      setWrongPicks((w) => [...w, displayIdx]);
      if (failOnce('Chưa đúng – nghe lại và thử thêm một lần.')) return;
    }
    finalize(res, { tries: tries + 1, input: 'tap', wrongText: res.correct ? null : item.options[orig], rightText: item.options[item.answer] });
  };

  const submitText = (value) => {
    const v = value.trim();
    if (!v) return;
    const res = gradeItem(item, v);
    if (!res.correct && failOnce(type === 'dictation' ? `Khớp ${Math.round(res.score * 100)}% – nghe lại và sửa nhé.` : 'Chưa đúng – thử lại một lần.')) return;
    finalize(res, { tries: tries + 1, input: 'typed', response: v, wrongText: res.correct ? null : v, rightText: item.acceptedAnswers?.[0] || item.transcript });
  };

  const onSpeech = (t, meta = {}) => {
    const res = gradeItem(item, t);
    setLastSpoken({ text: t, res });
    const ok = type === 'listen_repeat' ? res.correct : res.achieved;
    if (!ok && failOnce(type === 'quick_response' ? (res.reason === 'not-english' ? 'Hãy trả lời bằng tiếng Anh nhé.' : res.reason === 'too-short' ? 'Câu hơi ngắn – thử nói đầy đủ hơn.' : 'Câu trả lời chưa đúng trọng tâm câu hỏi. Nghe lại và thử nữa.') : 'Máy chưa nghe rõ vài từ – nghe mẫu và thử lại.')) return;
    finalize(res, { tries: tries + 1, input: meta.input || 'typed', speakSec: meta.speakSec, response: t, latencyMs: latency.current });
  };
  const onSelf = () => finalize({ correct: true, score: 1, tags: [] }, { tries: tries + 1, input: 'self' });
  const onMicStart = (t) => { if (latency.current == null && audio.lastEnd.current) latency.current = t - audio.lastEnd.current; };

  const submitReading = () => {
    const arr = item.questions.map((_, i) => answers[i]);
    if (arr.some((x) => x == null)) return;
    finalize(gradeItem(item, arr), { tries: 1, input: 'tap' });
  };

  // ----- render -----
  const answered = !!final;
  const res = final?.res;
  const showFeedback = answered && (practice || reveal);

  return (
    <div className="space-y-3">
      {item.prompt && !['quick_response', 'listen_choose'].includes(type) && <p className="text-base font-extrabold">{item.prompt}</p>}

      {/* Phản xạ nhanh: NPC hỏi bằng giọng nói */}
      {type === 'quick_response' && (
        <div className="flex items-end gap-2">
          <div className="h-20 w-14 shrink-0"><Sprite rows={SPRITES.vendor} className="bob h-full w-full" /></div>
          <div className="card flex-1 p-3">
            <p className="text-sm font-bold opacity-70">Nghe câu hỏi rồi trả lời bằng tiếng Anh (không cần đúng một đáp án cố định).</p>
            {(showQ || answered) && <p className="mt-1 text-lg font-extrabold">“{item.transcript}”</p>}
            {(showQ || answered) && item.translation && <p className="text-sm italic opacity-70">{item.translation}</p>}
          </div>
        </div>
      )}

      {isAudio && (
        <AudioPanel
          audio={audio} lines={item.audio.lines} practice={practice} answered={answered} rate={rate}
          maxPlays={practice ? null : 2}
          segmented={flags.segmented}
          onSlow={() => flag('slow')} onSegment={() => flag('segmented')}
        />
      )}

      {/* Lựa chọn */}
      {choice && (
        <div className="space-y-2">
          {type === 'listen_choose' && <p className="text-lg font-extrabold">{item.prompt}</p>}
          {choice.options.map((o, i) => {
            const isAns = showFeedback && i === choice.answer;
            const isWrong = wrongPicks.includes(i);
            return (
              <button key={i} disabled={!canAnswer || answered || isWrong} onClick={() => pickOption(i)}
                className={`btn w-full text-left text-base ${isAns ? 'bg-leaf-500 text-white' : isWrong ? 'bg-red-200 text-red-800 line-through' : 'border-2 border-[#e7d3ad] bg-white'} ${!canAnswer ? 'opacity-40' : ''}`}>
                {o}
              </button>
            );
          })}
          {!canAnswer && <p className="text-center text-xs opacity-60">Hãy nghe trước khi chọn</p>}
        </div>
      )}

      {/* Nghe chép / điền từ / hoàn thành câu */}
      {['dictation', 'fill_blank', 'complete_sentence'].includes(type) && !answered && (
        <div className="space-y-2">
          {item.blankText && <p className="card p-3 text-center text-lg font-bold">{item.blankText}</p>}
          <input
            value={text} onChange={(e) => setText(e.target.value)} disabled={!canAnswer}
            onKeyDown={(e) => e.key === 'Enter' && submitText(text)}
            placeholder={type === 'dictation' ? 'Gõ lại câu bạn nghe được…' : 'Gõ từ còn thiếu…'}
            className="w-full rounded-2xl border-2 border-[#e7d3ad] bg-white p-3 text-base outline-none focus:border-leaf-500"
            autoCapitalize="none" autoCorrect="off" spellCheck={false}
          />
          <button className="btn-green w-full" disabled={!text.trim() || !canAnswer} onClick={() => submitText(text)}>Kiểm tra</button>
        </div>
      )}

      {/* Sắp xếp câu */}
      {type === 'build_sentence' && !answered && (
        <div className="space-y-2">
          <div className="card flex min-h-[56px] flex-wrap gap-2 p-3">
            {picked.length === 0 && <span className="text-sm opacity-50">Chạm các mảnh bên dưới theo đúng thứ tự</span>}
            {picked.map((ti, k) => <button key={k} className="rounded-xl bg-leaf-500 px-3 py-2 font-bold text-white" onClick={() => setPicked((p) => p.filter((_, j) => j !== k))}>{item.tiles[ti]}</button>)}
          </div>
          <div className="flex flex-wrap gap-2">
            {tileOrder.filter((ti) => !picked.includes(ti)).map((ti) => <button key={ti} className="min-h-[44px] rounded-xl border-2 border-[#e7d3ad] bg-white px-3 font-bold" onClick={() => setPicked((p) => [...p, ti])}>{item.tiles[ti]}</button>)}
          </div>
          <button className="btn-green w-full" disabled={picked.length !== item.tiles.length} onClick={() => { const v = picked.map((i) => item.tiles[i]).join(' '); setPicked([]); submitText(v); }}>Kiểm tra</button>
        </div>
      )}

      {/* Đọc hiểu */}
      {type === 'read_choose' && (
        <div className="space-y-3">
          <Passage item={item} onGloss={() => { if (!answered) flag('usedTranslation'); }} />
          {item.questions.map((q, qi) => {
            const sc = shuffleChoice(q.options, q.answer, item.id + qi);
            return (
              <div key={qi}>
                <p className="mb-1 font-extrabold">{qi + 1}. {q.q}</p>
                <div className="space-y-1.5">
                  {sc.options.map((o, i) => {
                    const orig = sc.order[i];
                    const chosen = answers[qi] === orig;
                    const right = showFeedback && orig === q.answer;
                    const wrong = showFeedback && chosen && orig !== q.answer;
                    return <button key={i} disabled={answered} onClick={() => setAnswers((a) => ({ ...a, [qi]: orig }))} className={`btn w-full text-left text-sm ${right ? 'bg-leaf-500 text-white' : wrong ? 'bg-red-200 text-red-800' : chosen ? 'bg-sky-100 border-2 border-sky-400' : 'border-2 border-[#e7d3ad] bg-white'}`}>{o}</button>;
                  })}
                </div>
                {showFeedback && q.why && <p className="mt-1 text-xs opacity-75">💡 {q.why}</p>}
              </div>
            );
          })}
          {!answered && <button className="btn-green w-full" disabled={item.questions.some((_, i) => answers[i] == null)} onClick={submitReading}>Nộp bài</button>}
        </div>
      )}

      {/* Nói: lặp lại / phản xạ */}
      {type === 'listen_repeat' && (
        <div className="card p-3 text-center">
          {showText || answered
            ? <p className="text-xl font-extrabold">{lastSpoken ? lastSpoken.res.words.map((w, i) => <span key={i} className={w.ok ? 'text-leaf-700' : 'text-red-600 underline decoration-wavy'}>{w.text} </span>) : item.transcript}</p>
            : <p className="text-sm opacity-60">(Đang ẩn chữ – luyện nghe & nhắc lại)</p>}
          {item.translation && <p className="text-sm italic opacity-70">{item.translation}</p>}
          {!answered && <button className="mt-1 text-sm underline opacity-70" onClick={() => setShowText((v) => !v)}>{showText ? 'Ẩn chữ' : 'Hiện chữ'}</button>}
        </div>
      )}
      {type === 'quick_response' && practice && !answered && (
        <div className="flex gap-2">
          <button className="btn-cream flex-1 text-sm" onClick={() => { setShowQ(true); flag('usedTranscript'); }} disabled={showQ}>👀 Hiện câu hỏi</button>
          <button className="btn-cream flex-1 text-sm" onClick={() => { setShowFrame(true); flag('usedHint'); }} disabled={showFrame}>💡 Gợi ý khung câu</button>
        </div>
      )}
      {type === 'quick_response' && showFrame && !answered && item.frame && <p className="rounded-xl bg-amber-50 p-2 text-center font-bold">{item.frame}</p>}

      {['listen_repeat', 'quick_response'].includes(type) && !answered && (
        audio.plays === 0
          ? <p className="text-center text-sm opacity-70">Nghe trước rồi mới trả lời nhé.</p>
          : <>
            <SpeakInput key={tries} lang={lang} forceTyping={forceTyping} allowTyping={!micOnly} onStart={onMicStart} onSubmit={onSpeech} onSelfGrade={practice && type === 'listen_repeat' ? onSelf : undefined} placeholder="Gõ câu bạn nói..." />
            {!micOnly && <p className="text-center text-[11px] opacity-60">Trả lời bằng cách gõ hoặc tự chấm vẫn được lưu, nhưng không tính là bằng chứng kỹ năng Nói.</p>}
          </>
      )}
      {micOnly && !answered && onSkipSection && (
        <button className="w-full py-2 text-sm underline opacity-70" onClick={onSkipSection}>Micro không hoạt động? Bỏ qua phần Nói</button>
      )}

      {retryMsg && !answered && <p className="pop rounded-xl bg-amber-100 p-2 text-center text-sm font-bold">{retryMsg}</p>}

      {/* Phản hồi sau khi trả lời */}
      {showFeedback && (
        <Feedback item={item} res={res} meta={final.meta} audio={audio} lang={lang} practice={practice} onTranslate={() => flag('usedTranslation')} />
      )}
      {showFeedback && <button className="btn-green w-full text-lg" onClick={() => send(final.res, final.meta)}>Tiếp tục ▶</button>}
    </div>
  );
}

function Feedback({ item, res, meta, audio, lang, practice }) {
  const type = item.exerciseType;
  const ok = res.correct;
  const head = type === 'quick_response'
    ? (ok ? 'Bạn đã trả lời đúng trọng tâm câu hỏi 👍' : 'Câu trả lời chưa đạt yêu cầu của câu hỏi')
    : type === 'listen_repeat'
      ? `Máy nhận ra ${Math.round(res.score * 100)}% số từ`
      : ok ? (meta.tries > 1 ? 'Đúng ở lần thử thứ hai' : 'Chính xác! 🎉') : 'Chưa đúng';
  return (
    <div className="pop space-y-2">
      <div className={`rounded-2xl p-3 text-center font-bold ${ok ? 'bg-leaf-300/50' : 'bg-amber-100'}`}>
        {head}
        {meta.input === 'typed' && ['quick_response', 'listen_repeat'].includes(type) && <p className="text-xs font-normal">Bạn trả lời bằng cách gõ – không tính vào kỹ năng Nói.</p>}
        {meta.input === 'self' && <p className="text-xs font-normal">Tự chấm – chỉ để luyện tập, không tính vào đánh giá.</p>}
        {type === 'listen_repeat' && meta.input === 'voice' && <p className="text-xs font-normal">Đây là mức máy nhận diện được nội dung, KHÔNG phải điểm phát âm. Đánh giá phát âm cần dịch vụ chuyên dụng (V2.2).</p>}
      </div>

      {['dictation'].includes(type) && res.words && (
        <p className="card p-3 text-center font-bold">{res.words.map((w, i) => <span key={i} className={w.ok ? 'text-leaf-700' : 'text-red-600 underline decoration-wavy'}>{w.text} </span>)}</p>
      )}
      {['fill_blank', 'complete_sentence', 'build_sentence'].includes(type) && !ok && (
        <p className="rounded-xl bg-white p-2 text-center">Đáp án: <b>{item.blankText ? item.blankText.replace('____', item.acceptedAnswers[0]) : item.acceptedAnswers[0]}</b></p>
      )}
      {['fill_blank', 'complete_sentence', 'build_sentence'].includes(type) && ok && item.blankText && (
        <p className="rounded-xl bg-white p-2 text-center font-bold">{item.blankText.replace('____', meta.response)}</p>
      )}

      {type === 'quick_response' && (
        <div className="space-y-2 rounded-2xl bg-white p-3 text-sm">
          {meta.response && <p><span className="opacity-60">Bạn vừa nói:</span> “{meta.response}”</p>}
          {res.issues?.slice(0, 3).map((is, k) => (
            <div key={k} className="rounded-xl bg-amber-50 p-2">
              <p><span className="opacity-60">Cách nói đúng:</span> <b>“{is.corrected}”</b></p>
              <p className="opacity-80">💡 {is.why}</p>
            </div>
          ))}
          {item.samples?.length > 0 && (
            <div>
              <p className="opacity-60">Cách nói tự nhiên (một vài lựa chọn):</p>
              {item.samples.map((s, k) => (
                <button key={k} className="mt-1 flex w-full items-center gap-2 rounded-xl bg-sky-50 p-2 text-left" onClick={() => speakLines([{ s: 'B', t: s }], { lang })}>
                  <Speaker s={16} /> {s}
                </button>
              ))}
            </div>
          )}
          {!ok && res.reason === 'off-task' && <p className="opacity-80">Gợi ý khung câu: <b>{item.frame}</b></p>}
          {res.issues?.length > 0 && <p className="text-xs opacity-60">Đã lưu lỗi vào Sổ lỗi để ôn ở các bài sau: {res.issues.map((i) => tagVi(i.tag)).join(', ')}.</p>}
          {meta.latencyMs != null && meta.input === 'voice' && <p className="text-xs opacity-60">Thời gian bắt đầu trả lời: {(meta.latencyMs / 1000).toFixed(1)} giây (chỉ để theo dõi – nói nhanh không đồng nghĩa giao tiếp tốt hơn).</p>}
          <p className="text-[11px] opacity-50">Chấm dựa trên nội dung câu trả lời (từ transcript). Phát âm chưa được đánh giá.</p>
        </div>
      )}

      {item.explanation && (practice || !ok) && <p className="rounded-xl bg-white p-2 text-sm">💡 {item.explanation}</p>}
      {item.audio && type !== 'quick_response' && type !== 'listen_repeat' && <Transcript item={item} audio={audio} lang={lang} />}
      {!ok && res.tags?.length > 0 && type !== 'quick_response' && <p className="text-xs opacity-60">Ghi vào Sổ lỗi: {[...new Set(res.tags)].map(tagVi).join(', ')}</p>}
    </div>
  );
}
