import { useEffect, useRef, useState } from 'react';
import { LEVELS, SCENES, TURNS, scriptedLine } from '../content/conversations.js';
import { askRosie, hasAI } from '../lib/ai.js';
import { speakLines, stopSpeaking, ttsSupported } from '../lib/speech.js';
import { Close, Speaker } from './Icons.jsx';
import { Sprite, SPRITES } from './Pixel.jsx';
import { Diner } from './Village.jsx';
import Sheet from './Sheet.jsx';
import ConversationInput from './ConversationInput.jsx';

const MODE = { gateway: 'AI của Farm English', personal: 'AI cá nhân', guided: 'Theo mẫu' };

export default function ConversationSheet({ ai, band, ...props }) {
  const [scene, setScene] = useState(null);
  const [selected, setSelected] = useState(SCENES[0]);
  const [level, setLevel] = useState(LEVELS.includes(band) ? band : 'A1');
  const [mode, setMode] = useState('gateway');
  const [round, setRound] = useState(0);

  if (scene) return (
    <Conversation {...props} key={round} scene={scene} level={level} initialMode={mode} ai={ai}
      onBack={() => setScene(null)} onRepeat={() => setRound(round + 1)} />
  );

  return (
    <Sheet title="Luyện nói với Rosie" subtitle={`${TURNS} lượt trò chuyện bằng tiếng Anh`} onClose={props.onClose}>
      <div className="relative my-2 flex h-24 items-center overflow-hidden rounded-2xl bg-[#b5e3f9]">
        <div className="absolute inset-x-0 bottom-0 h-7 bg-[#92cd57]" />
        <div className="absolute -right-3 bottom-4 h-20 w-28"><Diner /></div>
        <Sprite rows={SPRITES.vendor} className="bob absolute bottom-2 right-16 h-16 w-12" />
        <Sprite rows={SPRITES.flower} className="absolute bottom-2 right-3 h-5 w-5" />
        <p className="relative ml-3 max-w-[55%] rounded-2xl rounded-br-sm bg-white px-3 py-2 text-sm font-bold leading-snug shadow-sm" lang="en">
          Hi, I’m Rosie!<br />Let’s chat.
        </p>
      </div>
      <div className="my-3 flex items-center justify-between">
        <h3 className="font-extrabold">Chọn tình huống</h3>
        <select aria-label="Trình độ hội thoại" value={level} onChange={(e) => setLevel(e.target.value)}
          className="min-h-10 rounded-xl border-2 border-[#e7d3ad] bg-white px-2 font-bold">
          {LEVELS.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {SCENES.map((s) => (
          <button key={s.id} onClick={() => setSelected(s)} aria-pressed={s === selected}
            className={`flex flex-col items-start rounded-2xl border-2 p-2.5 text-left ${s === selected ? 'border-[#176e69] bg-teal-50' : 'border-[#e7d3ad] bg-white'}`}>
            <span className="flex w-full justify-between text-xl" aria-hidden="true">{s.icon}
              {s === selected && <span className="grid h-5 w-5 place-items-center rounded-full bg-[#176e69] text-xs text-white">✓</span>}
            </span>
            <b className="my-1 text-sm">{s.title}</b>
            <span className="text-xs leading-snug opacity-80">{s.goal}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 flex rounded-2xl bg-[#f1e2c4] p-1">
        {Object.keys(MODE).filter((m) => m !== 'personal' || hasAI(ai)).map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}
            className={`min-h-11 flex-1 rounded-xl px-1 text-sm font-bold ${mode === m ? 'bg-white shadow' : 'opacity-75'}`}>
            {m === 'gateway' ? 'Hội thoại AI' : MODE[m]}
          </button>
        ))}
      </div>
      <p className="my-3 text-xs leading-relaxed text-stone-700">
        {mode === 'guided' ? 'Rosie dùng câu hỏi có sẵn. Bạn có thể nghe lại và xem câu trả lời mẫu. Không gửi nội dung đến AI.'
          : mode === 'personal' ? `Gửi đoạn hội thoại tới ${ai.provider === 'openai' ? 'OpenAI' : 'Gemini'} bằng key trong Cài đặt. Nhà cung cấp có thể tính phí.`
            : 'Rosie trả lời và góp ý theo câu bạn nói. Văn bản được gửi qua Vercel AI Gateway. Nhà cung cấp có thể lưu nội dung để cải thiện AI. Đừng chia sẻ thông tin riêng tư.'}
        {' '}Trình duyệt có thể xử lý giọng nói trực tuyến. App không lưu bản ghi hay đoạn chat.
      </p>
      <button className="btn w-full bg-[#176e69] text-white" onClick={() => setScene(selected)}>
        {mode === 'guided' ? 'Luyện theo mẫu' : 'Bắt đầu trò chuyện'}
      </button>
    </Sheet>
  );
}

function RosieLine({ line, play, disabled, latest }) {
  const [translate, setTranslate] = useState(false);
  const [hint, setHint] = useState(false);
  return (
    <article className="mr-4 rounded-2xl rounded-tl-sm border border-[#eadabe] bg-white px-3 pb-1 pt-3 shadow-sm">
      <p className="text-base font-bold leading-snug" lang="en">{line.reply}</p>
      {translate && <p className="mt-1 text-sm opacity-80">{line.vi}</p>}
      <div className="flex flex-wrap items-center gap-x-4 text-sm font-bold text-[#176e69]">
        {ttsSupported() && <button disabled={disabled} onClick={() => play(line.reply)} className="flex min-h-10 items-center gap-1 disabled:opacity-40"><Speaker s={18} />Nghe lại</button>}
        <button className="min-h-10" onClick={() => setTranslate(!translate)}>{translate ? 'Ẩn dịch' : 'Dịch'}</button>
        {latest && line.hint && <button className="min-h-10" onClick={() => setHint(!hint)}>{hint ? 'Ẩn gợi ý' : 'Gợi ý'}</button>}
      </div>
      {latest && hint && <p className="mb-2 rounded-xl bg-amber-50 p-2 text-sm" lang="en">{line.hint}</p>}
    </article>
  );
}

function Conversation({ scene, level, initialMode, ai, lang, rate, onRate, forceTyping, onTurn, onBack, onClose, onRepeat }) {
  const [mode, setMode] = useState(initialMode);
  const [turns, setTurns] = useState([]);
  const [listening, setListening] = useState(false);
  const [autoRead, setAutoRead] = useState(ttsSupported);
  const [audioError, setAudioError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const pending = useRef(null);
  const history = useRef(null);
  const dialog = useRef(null);
  const first = scriptedLine(scene, 0);
  const count = turns.length;
  const done = count === TURNS;
  const voices = turns.filter((t) => t.duration > 0).length;

  function play(text) {
    setAudioError(false);
    const onAudioError = () => setAudioError(true);
    speakLines([{ t: text }], { lang, rate, onAudioError }).catch(onAudioError);
  }

  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    if (autoRead) play(first.reply);
    return () => { el.close(); pending.current?.abort(); pending.current = null; stopSpeaking(); };
  }, []);

  useEffect(() => {
    const el = history.current;
    el.scrollTop = el.scrollHeight;
  }, [count]);

  const cancel = () => {
    pending.current?.abort();
    pending.current = null;
    setBusy(false);
  };

  const send = async (answer, duration, guided) => {
    if (pending.current || done || listening) return;
    stopSpeaking();
    setFailure('');
    const nextMode = guided ? 'guided' : mode;
    const pair = { question: turns.at(-1)?.line.reply || first.reply, answer };
    let line;
    if (nextMode === 'guided') {
      line = scriptedLine(scene, count + 1);
    } else {
      const controller = new AbortController();
      pending.current = controller;
      setBusy(true);
      const timer = setTimeout(() => controller.abort(), 25000);
      try {
        const pairs = [...turns.map((t) => t.pair), pair];
        line = await askRosie({ sceneId: scene.id, level, pairs }, mode === 'personal' ? ai : null, controller.signal);
        if (pending.current !== controller) return;
      } catch (e) {
        if (pending.current === controller) {
          setFailure(e.message === 'busy' ? 'AI đang bận. Thử lại sau một phút nhé.'
            : mode === 'personal' ? 'Chưa nhận được phản hồi. Hãy kiểm tra kết nối và key trong Cài đặt.'
              : 'Chưa kết nối được với Rosie. Câu của bạn vẫn ở đây.');
        }
        return;
      } finally {
        clearTimeout(timer);
        if (pending.current === controller) { pending.current = null; setBusy(false); }
      }
    }
    setMode(nextMode);
    setTurns([...turns, { pair, line, duration }]);
    onTurn(duration);
    if (autoRead) play(line.reply);
  };

  const lineProps = { play, disabled: listening || busy };
  return (
    <dialog ref={dialog} aria-label="Luyện nói với Rosie" onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="m-auto h-[100dvh] max-h-[100dvh] w-full max-w-md bg-cream text-bark backdrop:bg-black/40">
      <div className="flex h-full flex-col">
        <header className="pt-safe shrink-0 border-b border-[#e7d3ad] px-4 pb-2">
          <div className="flex items-center gap-2">
            <Sprite rows={SPRITES.vendor} className="h-12 w-9 shrink-0" />
            <div className="flex-1">
              <h2 className="font-extrabold">{scene.title}</h2>
              <p className="text-xs">{MODE[mode]} · {level} · {count}/{TURNS}</p>
            </div>
            <button aria-label="Đóng" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full bg-[#f1e2c4]"><Close /></button>
          </div>
          <div className="mt-2 flex gap-1" aria-hidden="true">
            {scene.lines.slice(0, TURNS).map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < count ? 'bg-[#176e69]' : 'bg-[#e7d3ad]'}`} />)}
          </div>
        </header>
        <div ref={history} role="log" aria-label="Hội thoại" className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain break-words bg-[#fcf0d8] p-4 [overflow-wrap:anywhere]">
          <p className="text-center text-xs font-bold">{scene.icon} {scene.goal}</p>
          <RosieLine line={first} {...lineProps} latest={!count} />
          {turns.map(({ pair, line, duration }, i) => (
            <div key={i} className="space-y-2">
              <div className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-tr-sm bg-[#176e69] px-3 py-2 text-white">
                <p className="text-xs font-bold opacity-80">{duration ? 'Bạn nói' : 'Bạn nhập'}</p>
                <p lang="en">{pair.answer}</p>
              </div>
              {line.tip && <div className="ml-5 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm">
                <b>Góp ý</b> · {line.tip}
                {line.corrected && <p className="mt-1 font-bold" lang="en">{line.corrected}</p>}
              </div>}
              <RosieLine line={line} {...lineProps} latest={i === count - 1} />
            </div>
          ))}
          {done && (
            <div className="rounded-2xl bg-white p-3 text-center">
              <h3 className="font-extrabold">🌻 Hoàn thành {TURNS} lượt!</h3>
              <p className="text-sm">{voices} lượt micro · {count - voices} lượt nhập tay</p>
              <p className="mt-1 text-xs">Cuộn lên để ôn lại trước khi đóng.</p>
            </div>
          )}
        </div>
        <footer className="pb-safe shrink-0 space-y-2 border-t border-[#e7d3ad] px-3 pt-2">
          {ttsSupported() && <div className="flex items-center justify-between text-sm font-bold">
            <label className="flex min-h-9 items-center gap-1.5">
              <input type="checkbox" className="h-4 w-4 accent-[#176e69]" checked={autoRead}
                onChange={() => { if (autoRead) stopSpeaking(); setAutoRead(!autoRead); }} />Tự đọc
            </label>
            <select aria-label="Tốc độ đọc" className="min-h-9 rounded-lg bg-[#f1e2c4] px-1" value={rate} onChange={(e) => onRate(Number(e.target.value))}>
              {[0.75, 1, 1.25].map((v) => <option key={v} value={v}>{v}×</option>)}
            </select>
            <button className="min-h-9 text-[#176e69]" onClick={onBack}>Đổi chủ đề</button>
          </div>}
          {!ttsSupported() && <button className="text-sm font-bold underline" onClick={onBack}>Đổi chủ đề</button>}
          {audioError && <p className="text-xs" role="status">Chưa phát được âm thanh. Thử bấm Nghe lại hoặc kiểm tra giọng đọc tiếng Anh.</p>}
          {done ? (
            <div className="flex gap-2">
              <button className="btn-cream flex-1" onClick={onRepeat}>Luyện lại</button>
              <button className="btn flex-1 bg-[#176e69] text-white" onClick={onClose}>Về nông trại</button>
            </div>
          ) : (
            <ConversationInput key={count} lang={lang} forceTyping={forceTyping} onSend={send} onListening={setListening}
              busy={busy} failure={failure} onCancel={cancel} />
          )}
        </footer>
      </div>
    </dialog>
  );
}
