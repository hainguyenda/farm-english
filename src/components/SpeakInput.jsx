import { useEffect, useRef, useState } from 'react';
import { createRecognizer, sttSupported, stopSpeaking, isStandalone } from '../lib/speech.js';
import { Mic } from './Icons.jsx';
import { sfx } from '../lib/sfx.js';

// Nút "Nhấn giữ để nói" + chế độ dự phòng nhập tay / tự chấm.
// onSubmit(text, { input: 'voice' | 'typed', speakSec }) – input dùng để phân biệt bằng chứng NÓI thật với gõ phím.
// allowTyping=false: chỉ dùng micro (bài kiểm tra phần Nói).
export default function SpeakInput({ lang, onSubmit, onSelfGrade, onStart, forceTyping, allowTyping = true, placeholder = 'Gõ câu bạn nói...' }) {
  const supported = sttSupported();
  const [typing, setTyping] = useState(allowTyping && (forceTyping || !supported));
  const [rec, setRec] = useState(false);
  const [live, setLive] = useState('');
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const r = useRef(null);
  const downAt = useRef(0);

  useEffect(() => () => r.current?.abort(), []);

  const start = (e) => {
    e.preventDefault();
    if (rec) return;
    try { e.currentTarget.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
    stopSpeaking(); // tránh xung đột audio session trên iOS
    setError('');
    setLive('');
    downAt.current = Date.now();
    onStart?.(downAt.current);
    const recognizer = createRecognizer({
      lang,
      onInterim: setLive,
      onError: (msg) => setError(msg),
      onResult: (t) => {
        setRec(false);
        if (Date.now() - downAt.current < 600 && !t) { setError('Hãy NHẤN GIỮ nút mic trong lúc nói, nói xong mới thả ra.'); return; }
        if (t) onSubmit(t, { input: 'voice', speakSec: Math.min(180, (Date.now() - downAt.current) / 1000) });
        else setError((prev) => prev || 'Chưa nghe rõ. Thử lại hoặc chuyển sang nhập tay.');
      },
      onEnd: () => setRec(false),
    });
    r.current = recognizer;
    setRec(true);
    sfx('tap');
    recognizer.start();
  };
  const stop = () => {
    if (!r.current) return;
    // đợi một chút để iOS kịp trả từ cuối
    const cur = r.current;
    setTimeout(() => cur.stop(), 350);
  };

  if (!supported && !allowTyping)
    return <p className="rounded-xl bg-amber-100 p-3 text-sm">Trình duyệt này không hỗ trợ nhận diện giọng nói, nên phần này chưa thể đánh giá. Trên iPhone hãy mở bằng Safari và bật Đọc chính tả.</p>;

  if (typing)
    return (
      <div className="space-y-2">
        {!supported && (
          <p className="rounded-xl bg-amber-100 p-2 text-xs">
            Trình duyệt này chưa hỗ trợ nhận diện giọng nói{isStandalone() ? ' khi mở từ màn hình chính. Hãy thử mở bằng Safari' : ''}. Bạn hãy nói to thành tiếng rồi gõ lại câu, hoặc tự chấm.
          </p>
        )}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          placeholder={placeholder}
          className="w-full rounded-2xl border-2 border-[#e7d3ad] bg-white p-3 text-base outline-none focus:border-leaf-500"
          autoCapitalize="sentences"
          autoCorrect="off"
        />
        <div className="flex gap-2">
          <button className="btn-green flex-1" disabled={!text.trim()} onClick={() => { onSubmit(text.trim(), { input: 'typed', speakSec: 0 }); setText(''); }}>Chấm điểm</button>
          {onSelfGrade && <button className="btn-cream flex-1 text-sm" onClick={onSelfGrade}>Tôi đã nói đúng ✓</button>}
        </div>
        {supported && !forceTyping && <button className="w-full py-2 text-sm underline opacity-70" onClick={() => setTyping(false)}>Quay lại dùng Micro</button>}
      </div>
    );

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        className={`no-select grid h-24 w-24 place-items-center rounded-full text-white shadow-[0_6px_0_rgba(0,0,0,.2)] transition-transform ${rec ? 'recording scale-110 bg-red-500' : 'bg-leaf-500'}`}
        style={{ touchAction: 'none' }}
        onPointerDown={start}
        onPointerUp={stop}
        onPointerCancel={stop}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="Nhấn giữ để nói"
      >
        <Mic s={40} />
      </button>
      <p className="text-sm font-bold">{rec ? 'Đang nghe... thả tay khi nói xong' : 'Nhấn GIỮ để nói'}</p>
      {live && <p className="min-h-[24px] text-center italic opacity-80">“{live}”</p>}
      {error && <p className="rounded-xl bg-red-100 p-2 text-center text-sm text-red-700">{error}</p>}
      <div className="flex w-full gap-2">
        {allowTyping && <button className="btn-cream flex-1 text-sm" onClick={() => setTyping(true)}>⌨️ Ồn quá? Nhập tay</button>}
        {onSelfGrade && <button className="btn-cream flex-1 text-sm" onClick={onSelfGrade}>Tự chấm ✓</button>}
      </div>
    </div>
  );
}
