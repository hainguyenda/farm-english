import { useEffect, useRef, useState } from 'react';
import { LEVELS, SCENES, TURNS, scriptedLine } from '../content/conversations.js';
import { askRosie, hasAI, hasLocalModel, askLocalRosie } from '../lib/ai.js';
import { speakLines, stopSpeaking, ttsSupported } from '../lib/speech.js';
import { Close, Speaker } from './Icons.jsx';
import { Sprite, SPRITES } from './Pixel.jsx';
import { Diner } from './Village.jsx';
import Sheet from './Sheet.jsx';
import ConversationInput from './ConversationInput.jsx';

function sceneLabel(scene, mode) {
  if (scene.id === 'chat' && mode === 'guided')
    return { title: 'Một ngày của bạn', goal: 'Kể về hôm nay và kế hoạch ngày mai.' };
  return scene;
}

const MODE = { local: 'Trên máy', personal: 'AI cá nhân', gateway: 'AI chung', guided: 'Theo mẫu' };

export default function ConversationSheet({ ai, band, ...props }) {
  const [scene, setScene] = useState(null);
  const [selected, setSelected] = useState(SCENES[0]);
  const [level, setLevel] = useState(LEVELS.includes(band) ? band : 'A1');
  const [choice, setChoice] = useState(null);
  const [local, setLocal] = useState(false);
  const [sessionAI, setSessionAI] = useState({ provider: 'gemini', key: '' });
  const personal = hasAI(ai) ? ai : sessionAI;
  const mode = choice || (local ? 'local' : hasAI(ai) ? 'personal' : 'guided');
  const provider = personal.provider === 'openai' ? 'OpenAI' : 'Gemini';
  const [round, setRound] = useState(0);
  useEffect(() => { hasLocalModel().then(setLocal); }, []);

  if (scene) return (
    <Conversation {...props} key={round} scene={scene} level={level} initialMode={mode} ai={personal}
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
        {mode === 'guided' ? <span className="rounded-xl bg-white p-2 text-xs font-bold">Câu hỏi có sẵn</span> : <select aria-label="Trình độ hội thoại" value={level} onChange={(e) => setLevel(e.target.value)}
          className="min-h-10 rounded-xl border-2 border-[#e7d3ad] bg-white px-2 font-bold">
          {LEVELS.map((l) => <option key={l}>{l}</option>)}
        </select>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {SCENES.map((s) => (
          <button key={s.id} onClick={() => setSelected(s)} aria-pressed={s === selected}
            className={`flex flex-col items-start rounded-2xl border-2 p-2.5 text-left ${s === selected ? 'border-[#176e69] bg-teal-50' : 'border-[#e7d3ad] bg-white'}`}>
            <span className="flex w-full justify-between text-xl" aria-hidden="true">{s.icon}
              {s === selected && <span className="grid h-5 w-5 place-items-center rounded-full bg-[#176e69] text-xs text-white">✓</span>}
            </span>
            <b className="my-1 text-sm">{sceneLabel(s, mode).title}</b>
            <span className="text-xs leading-snug opacity-80">{sceneLabel(s, mode).goal}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 flex rounded-2xl bg-[#f1e2c4] p-1">
        {Object.keys(MODE).filter((m) => m !== 'local' || local).map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => setChoice(m)}
            className={`min-h-11 flex-1 rounded-xl px-1 text-sm font-bold ${mode === m ? 'bg-white shadow' : 'opacity-75'}`}>
            {MODE[m]}
          </button>
        ))}
      </div>
      {mode === 'personal' && !hasAI(ai) && (
        <div className="mt-2 flex gap-2">
          <select aria-label="Nhà cung cấp AI" value={sessionAI.provider}
            onChange={(e) => setSessionAI({ provider: e.target.value, key: '' })}
            className="rounded-xl border-2 border-[#e7d3ad] bg-white px-1 font-bold">
            <option value="gemini">Gemini</option>
            <option value="openai">OpenAI</option>
          </select>
          <input className="min-w-0 flex-1 rounded-xl border-2 border-[#e7d3ad] p-2" type="password"
            autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="API key cho buổi này"
            value={sessionAI.key} placeholder="API key cho buổi này" onChange={(e) => setSessionAI({ ...sessionAI, key: e.target.value })} />
        </div>
      )}
      <div className="my-3 space-y-1 text-xs leading-relaxed text-stone-700">
        {mode === 'guided' && <p>Rosie hỏi theo kịch bản có sẵn. Chọn <b>AI cá nhân</b> để nhận phản hồi theo câu bạn nói và góp ý bằng tiếng Việt.</p>}
        {mode === 'local' && <p>AI của trình duyệt trả lời và góp ý bằng tiếng Anh ngay trên máy. Không cần API key.</p>}
        {mode === 'personal' && <p>Văn bản được gửi tới {provider} để trò chuyện và nhận góp ý. {hasAI(ai) ? 'Dùng key trong Cài đặt.' : 'Key chỉ dùng đến khi đóng mục Nói AI.'} Nhà cung cấp có thể tính phí.</p>}
        {mode === 'gateway' && <p>AI chung cần chủ app xác minh tài khoản Vercel. Nội dung gửi qua Vercel AI Gateway có thể được nhà cung cấp lưu để cải thiện AI. Đừng chia sẻ thông tin riêng tư.</p>}
        <p>Trình duyệt có thể xử lý giọng nói trực tuyến. App không lưu bản ghi hay đoạn chat.</p>
      </div>
      <button className="btn sticky bottom-2 w-full bg-[#176e69] text-white disabled:bg-stone-500" onClick={() => { setChoice(mode); setScene(selected); }}
        disabled={mode === 'personal' && !hasAI(personal)}>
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
        {line.vi && <button className="min-h-10" onClick={() => setTranslate(!translate)}>{translate ? 'Ẩn dịch' : 'Dịch'}</button>}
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
    const viewport = window.visualViewport;
    const resize = () => {
      if (!viewport) return;
      el.style.height = `${viewport.height}px`;
      el.style.top = `${viewport.offsetTop}px`;
    };
    resize();
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    if (autoRead) play(first.reply);
    return () => {
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
      el.close();
      pending.current?.abort();
      pending.current = null;
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    const el = history.current;
    el.scrollTop = el.scrollHeight;
  }, [count, failure]);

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
        const payload = { sceneId: scene.id, level, pairs };
        line = mode === 'local' ? await askLocalRosie(payload, controller.signal)
          : await askRosie(payload, mode === 'personal' ? ai : null, controller.signal);
        if (pending.current !== controller) return;
      } catch (e) {
        if (pending.current === controller) {
          setFailure(e.message === 'busy' ? 'AI đang bận. Thử lại sau một phút nhé.'
            : e.message === 'disabled' ? 'AI chung chưa được kích hoạt. Bạn có thể luyện theo mẫu hoặc quay lại chọn AI cá nhân.'
            : mode === 'personal' ? 'Chưa nhận được phản hồi. Hãy kiểm tra kết nối và API key.'
            : mode === 'local' ? 'AI trên máy chưa trả lời được. Hãy thử một câu ngắn hơn.'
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
      className="mx-auto my-0 h-[100dvh] max-h-[100dvh] w-full max-w-md bg-cream text-bark backdrop:bg-black/40">
      <div className="flex h-full flex-col">
        <header className="pt-safe shrink-0 border-b border-[#e7d3ad] px-4 pb-2">
          <div className="flex items-center gap-2">
            <Sprite rows={SPRITES.vendor} className="h-12 w-9 shrink-0" />
            <div className="flex-1">
              <h2 className="font-extrabold">{sceneLabel(scene, mode).title}</h2>
              <p className="text-xs">{MODE[mode]}{mode !== 'guided' && ` · ${level}`} · {count}/{TURNS}</p>
            </div>
            <button aria-label="Đóng" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full bg-[#f1e2c4]"><Close /></button>
          </div>
          <div className="mt-2 flex gap-1" aria-hidden="true">
            {scene.lines.slice(0, TURNS).map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < count ? 'bg-[#176e69]' : 'bg-[#e7d3ad]'}`} />)}
          </div>
        </header>
        <div ref={history} role="log" aria-label="Hội thoại" className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain break-words bg-[#fcf0d8] p-4 [overflow-wrap:anywhere]">
          <p className="text-center text-xs font-bold">{scene.icon} {sceneLabel(scene, mode).goal}</p>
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
