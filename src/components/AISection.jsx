import { useState } from 'react';
import { AI_DEFAULT_MODEL, hasAI, testKey } from '../lib/ai.js';

// Cài đặt AI: nhà cung cấp, API key (lưu trên máy), trình độ, chủ đề.
export default function AISection({ ai, generating, onAI, onGenerate }) {
  const [msg, setMsg] = useState('');
  const [testing, setTesting] = useState(false);
  const [show, setShow] = useState(false);
  const provider = ai.provider || 'gemini';

  const test = async () => {
    setTesting(true); setMsg('');
    try { await testKey(ai); setMsg('✅ Key hoạt động!'); } catch (e) { setMsg('❌ ' + e.message); }
    setTesting(false);
  };

  const input = 'w-full rounded-xl border-2 border-[#e7d3ad] bg-white p-2.5 text-base outline-none focus:border-violet-400';

  return (
    <div className="mt-4 space-y-2 rounded-2xl border-2 border-violet-200 bg-violet-50 p-3">
      <h3 className="font-extrabold">✨ AI tự sinh bài & chấm lỗi</h3>
      <div className="flex rounded-2xl bg-white p-1">
        {[['gemini', 'Gemini'], ['openai', 'OpenAI']].map(([v, l]) => (
          <button key={v} onClick={() => onAI({ provider: v, model: '' })} className={`min-h-[40px] flex-1 rounded-xl text-sm font-bold ${provider === v ? 'bg-violet-500 text-white' : 'opacity-60'}`}>{l}</button>
        ))}
      </div>
      <label className="block text-sm font-bold">API key</label>
      <div className="flex gap-2">
        <input className={input} type={show ? 'text' : 'password'} value={ai.key} onChange={(e) => onAI({ key: e.target.value })} placeholder={provider === 'gemini' ? 'AIza...' : 'sk-...'} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
        <button className="shrink-0 rounded-xl bg-white px-3 text-sm font-bold" onClick={() => setShow((v) => !v)}>{show ? 'Ẩn' : 'Hiện'}</button>
      </div>
      <p className="text-xs opacity-70">
        Key chỉ lưu trên điện thoại này và không có trong file Export. Lấy key miễn phí tại aistudio.google.com (Gemini) hoặc platform.openai.com (OpenAI, trả phí theo lượt dùng).
      </p>
      <label className="block text-sm font-bold">Model <span className="font-normal opacity-60">(để trống = {AI_DEFAULT_MODEL[provider]})</span></label>
      <input className={input} value={ai.model} onChange={(e) => onAI({ model: e.target.value })} placeholder={AI_DEFAULT_MODEL[provider]} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
      <label className="block text-sm font-bold">Trình độ</label>
      <div className="flex rounded-2xl bg-white p-1">
        {['A2', 'B1', 'B2'].map((lv) => (
          <button key={lv} onClick={() => onAI({ level: lv })} className={`min-h-[40px] flex-1 rounded-xl text-sm font-bold ${ai.level === lv ? 'bg-violet-500 text-white' : 'opacity-60'}`}>{lv}</button>
        ))}
      </div>
      <label className="block text-sm font-bold">Chủ đề ưu tiên</label>
      <input className={input} value={ai.topics} onChange={(e) => onAI({ topics: e.target.value })} />
      <label className="flex items-center gap-2 py-1 text-sm font-bold">
        <input type="checkbox" className="h-5 w-5" checked={ai.auto} onChange={(e) => onAI({ auto: e.target.checked })} />
        Tự tạo bài mới mỗi ngày khi mở app
      </label>
      <div className="flex gap-2">
        <button className="btn-cream flex-1 text-sm" disabled={!hasAI(ai) || testing} onClick={test}>{testing ? 'Đang thử...' : 'Kiểm tra key'}</button>
        <button className="btn flex-1 bg-violet-500 text-sm text-white disabled:opacity-50" disabled={!hasAI(ai) || generating} onClick={onGenerate}>{generating ? 'Đang tạo bài...' : 'Tạo bài hôm nay'}</button>
      </div>
      {msg && <p className="text-sm font-bold">{msg}</p>}
    </div>
  );
}
