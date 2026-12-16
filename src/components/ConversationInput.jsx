import { useEffect, useRef, useState } from 'react';
import { createRecognizer, sttSupported, stopSpeaking } from '../lib/speech.js';
import { MAX_ANSWER } from '../content/conversations.js';
import { Mic } from './Icons.jsx';

// One tap starts a turn. Let the learner review recognition results before sending.
export default function ConversationInput({ lang, forceTyping, onSend, onListening, busy, failure, onCancel }) {
  const [draft, setDraft] = useState('');
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState('');
  const [duration, setDuration] = useState(0);
  const active = useRef(null);
  const canTalk = sttSupported() && !forceTyping;
  const valid = draft.trim() && draft.length <= MAX_ANSWER && !listening && !busy;

  useEffect(() => {
    const cancel = () => {
      const session = active.current;
      if (session) {
        active.current = null;
        clearTimeout(session.timer);
        session.rec.abort();
      }
    };
    const pause = () => {
      if (document.hidden && active.current) {
        cancel();
        setListening(false);
        onListening(false);
        setMessage('Đã dừng micro khi rời ứng dụng.');
      }
    };
    document.addEventListener('visibilitychange', pause);
    return () => { cancel(); document.removeEventListener('visibilitychange', pause); };
  }, [onListening]);

  const toggleMic = () => {
    if (busy) return;
    if (active.current) { active.current.stop(); return; }
    stopSpeaking();
    setMessage('');
    const session = { start: Date.now(), live: '' };
    active.current = session;
    setListening(true);
    onListening(true);
    const finish = (text, error) => {
      if (active.current !== session) return;
      active.current = null;
      clearTimeout(session.timer);
      setListening(false);
      onListening(false);
      if (text) {
        setDraft(text);
        setDuration(Math.min(60, ((session.end || Date.now()) - session.start) / 1000));
      } else {
        setDraft(draft);
        setMessage(error || 'Chưa nghe rõ. Hãy nói lại hoặc nhập câu trả lời.');
      }
    };
    try {
      session.rec = createRecognizer({
        lang, continuous: false,
        onInterim: (t) => {
          if (active.current === session) { session.live = t; setDraft(t); }
        },
        onResult: (t) => finish(t),
        onError: (msg, code) => {
          const denied = ['not-allowed', 'service-not-allowed'].includes(code);
          finish('', denied ? 'Hãy cho phép dùng micro và nhận diện giọng nói, hoặc gõ câu trả lời.' : msg);
        },
      });
      session.stop = () => {
        if (session.end) return;
        session.end = Date.now();
        clearTimeout(session.timer);
        session.timer = setTimeout(() => { finish(session.live); session.rec.abort(); }, 2500);
        session.rec.stop();
      };
      session.timer = setTimeout(session.stop, 60000);
      session.rec.start();
    } catch { finish('', 'Không bật được micro. Bạn có thể nhập câu trả lời.'); }
  };

  const send = (guided = false) => {
    if (valid) onSend(draft.trim(), duration, guided);
  };
  return (
    <div className="space-y-2">
      {failure && (
        <div className="rounded-xl bg-orange-100 p-2 text-sm" role="alert">
          {failure}
          <div className="mt-1 flex gap-4 font-bold underline">
            <button disabled={!valid} onClick={() => send()}>Thử lại</button>
            <button disabled={!valid} onClick={() => send(true)}>Tiếp tục theo mẫu</button>
          </div>
        </div>
      )}
      {message && <p role="alert" className="text-xs font-bold text-red-700">{message}</p>}
      {draft.length > MAX_ANSWER && <p role="alert" className="text-xs text-red-700">Rút gọn còn {MAX_ANSWER} ký tự để gửi.</p>}
      <div className="flex items-center gap-2">
        {canTalk && (
          <button disabled={busy} onClick={toggleMic} aria-pressed={listening}
            aria-label={listening ? 'Dừng micro' : draft ? 'Nói lại' : 'Bật micro'}
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-white disabled:opacity-40 ${listening ? 'recording bg-red-600' : 'bg-leaf-700'}`}>
            {listening ? <span className="h-4 w-4 rounded-sm bg-white" /> : <Mic s={25} />}
          </button>
        )}
        <textarea lang="en" aria-label="Câu trả lời" rows={2} readOnly={listening || busy}
          className="min-w-0 flex-1 resize-none select-text rounded-2xl border-2 border-[#e7d3ad] bg-white px-3 py-2 text-base leading-5 focus:border-leaf-700 focus:outline-none"
          value={draft} placeholder={listening ? 'Đang nghe…' : 'Nhập câu trả lời…'} enterKeyHint="send"
          onChange={(e) => { setDuration(0); setDraft(e.target.value); setMessage(''); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
          }} />
        {busy ? <button onClick={onCancel} className="font-bold text-red-700">Hủy</button>
          : <button className="min-h-12 rounded-2xl bg-[#176e69] px-3 font-bold text-white disabled:opacity-40" disabled={!valid} onClick={() => send()}>Gửi</button>}
      </div>
      <p className="text-center text-xs text-stone-600" role="status">
        {busy ? 'Rosie đang trả lời…' : listening ? 'Đang nghe… Chạm để dừng.' :
          !canTalk ? (forceTyping ? 'Chế độ nhập tay · Bật micro trong Cài đặt.' : 'Trình duyệt chưa hỗ trợ micro. Bạn có thể gõ.') :
          draft ? 'Chạm micro để nói lại hoặc bấm Gửi.' : 'Chạm micro để nói, sau đó kiểm tra và gửi.'}
      </p>
    </div>
  );
}
