import { useRef, useState } from 'react';
import Sheet from './Sheet.jsx';
import SpeedToggle from './SpeedToggle.jsx';
import { exportJSON, parseImport } from '../lib/storage.js';
import { speakLines, sttSupported, isStandalone } from '../lib/speech.js';
import AISection from './AISection.jsx';

export default function SettingsSheet({ state, lesson, dayNumber, generating, onSettings, onAI, onGenerate, onImport, onReset, onClose, onLearn }) {
  const s = state.settings;
  const file = useRef(null);
  const [msg, setMsg] = useState('');

  const importFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      onImport(parseImport(await f.text()));
      setMsg('Đã khôi phục dữ liệu ✓');
    } catch (err) {
      setMsg('Lỗi: ' + err.message);
    }
    e.target.value = '';
  };

  const Row = ({ label, children }) => (
    <div className="flex items-center justify-between gap-3 py-3 border-b border-[#ecdcbc]">
      <span className="font-bold">{label}</span>
      {children}
    </div>
  );

  return (
    <Sheet title="⚙️ Cài đặt" onClose={onClose}>
      <Row label="Giọng đọc">
        <div className="flex rounded-2xl bg-[#f1e2c4] p-1">
          {[['en-US', 'Anh-Mỹ'], ['en-GB', 'Anh-Anh']].map(([v, l]) => (
            <button key={v} onClick={() => { onSettings({ accent: v }); speakLines([{ s: 'A', t: 'Hello! Welcome to your farm.' }], { lang: v }); }} className={`min-h-[40px] rounded-xl px-3 text-sm font-bold ${s.accent === v ? 'bg-white shadow' : 'opacity-60'}`}>{l}</button>
          ))}
        </div>
      </Row>
      <Row label="Tốc độ mặc định"><SpeedToggle rate={s.rate} onChange={(rate) => onSettings({ rate })} /></Row>
      <Row label="Âm thanh hiệu ứng">
        <button className={`min-h-[40px] w-20 rounded-full font-bold ${s.sound ? 'bg-leaf-500 text-white' : 'bg-gray-300'}`} onClick={() => onSettings({ sound: !s.sound })}>{s.sound ? 'Bật' : 'Tắt'}</button>
      </Row>
      <Row label="Cách trả lời phần Nói">
        <div className="flex rounded-2xl bg-[#f1e2c4] p-1">
          {[['auto', 'Micro'], ['typing', 'Nhập tay']].map(([v, l]) => (
            <button key={v} onClick={() => onSettings({ inputMode: v })} className={`min-h-[40px] rounded-xl px-3 text-sm font-bold ${s.inputMode === v ? 'bg-white shadow' : 'opacity-60'}`}>{l}</button>
          ))}
        </div>
      </Row>
      <p className="py-2 text-xs opacity-70">
        Nhận diện giọng nói: {sttSupported() ? 'có hỗ trợ ✓' : 'không hỗ trợ trên trình duyệt này'}{isStandalone() ? ' · đang chạy như app' : ''}. Trên iPhone cần bật Đọc chính tả (Cài đặt › Cài đặt chung › Bàn phím) và cho phép Micro cho Safari.
      </p>

      <h3 className="mt-3 font-extrabold">Bài học</h3>
      <p className="text-sm">Đang học: <b>Bài {dayNumber}</b> – {lesson.topicVi}{lesson.ai ? ' ✨ (AI tạo)' : ''}. Làm xong Checkpoint cuối buổi để mở chủ đề hôm sau.</p>
      {onLearn && (
        <Row label="Tỷ lệ mới / ôn / điểm yếu">
          <div className="flex rounded-xl bg-[#f1e2c4] p-1">
            {[[0.5, 0.3, 0.2], [0.7, 0.2, 0.1], [0.3, 0.5, 0.2]].map(([n, r, w]) => {
              const m = state.learn?.mix || {};
              const on = m.new === n && m.review === r && m.weak === w;
              return <button key={n} onClick={() => onLearn({ mix: { new: n, review: r, weak: w } })} className={`min-h-[40px] rounded-xl px-2 text-xs font-bold ${on ? 'bg-white shadow' : 'opacity-60'}`}>{n * 100}/{r * 100}/{w * 100}</button>;
            })}
          </div>
        </Row>
      )}

      <h3 className="mt-4 font-extrabold">Sao lưu dữ liệu</h3>
      <div className="mt-2 flex gap-2">
        <button className="btn-green flex-1" onClick={() => exportJSON(state)}>Export JSON</button>
        <button className="btn-cream flex-1" onClick={() => file.current?.click()}>Import JSON</button>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={importFile} />
      </div>
      {msg && <p className="mt-2 text-center text-sm font-bold">{msg}</p>}

      <AISection ai={state.ai} generating={generating} onAI={onAI} onGenerate={onGenerate} />

      <button className="mt-6 w-full py-3 text-sm font-bold text-red-600 underline" onClick={() => { if (confirm('Xóa toàn bộ tiến độ và chơi lại từ đầu?')) onReset(); }}>Xóa dữ liệu & chơi lại</button>
      <p className="text-center text-xs opacity-50">Farm English v2.0 · Learning Foundation</p>
    </Sheet>
  );
}
