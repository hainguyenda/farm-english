import { useState } from 'react';
import { ArrowLeft, Download, Upload } from 'lucide-react';
import { useStudio, SKILLS, names } from '../studio.js';
import { LEVELS, exportJSON, parseImport, restore, KEY } from '../lib/storage.js';

export default function Settings() {
  const { s, update } = useStudio();
  const [pending, setPending] = useState(null);
  const [message, setMessage] = useState('');
  const setting = patch => update(prev => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  const read = async e => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setPending(null);
    try { setPending(parseImport(await f.text())); setMessage(''); }
    catch { setMessage('Không đọc được bản sao lưu. Tiến độ hiện tại được giữ nguyên.'); }
  };
  const apply = () => {
    try {
      restore(pending); update(pending); setPending(null); setMessage('Đã khôi phục dữ liệu học.');
    } catch { setMessage('Chưa thể nhập. Vui lòng kiểm tra dung lượng thiết bị.'); }
  };
  const undo = () => {
    try { setPending(parseImport(localStorage.getItem(KEY+'-before-import') || '')); setMessage(''); }
    catch { setMessage('Chưa có bản trước lần nhập gần nhất.'); }
  };
  return <div className="content stack">
    <div><a className="link" href="#home"><ArrowLeft/> Hôm nay</a><h1>Cài đặt</h1></div>
    <section className="panel pad stack">
      <h2>Mục tiêu mỗi ngày</h2>
      <div className="seg">{[1,2,3,4].map(n => <button key={n} aria-pressed={n===s.goal} onClick={() => update({...s,goal:n})}>{n} bài</button>)}</div>
      <p>Mỗi chủ đề và kỹ năng được tính một lần trong ngày. Điểm kiểm tra được theo dõi riêng.</p>
      <h2>Lộ trình cá nhân</h2>
      <div className="grid2">{SKILLS.map(k => <label key={k} className="row">{names[k]}
        <select value={s.track[k]} onChange={e => update({...s,track:{...s.track,[k]:e.target.value}})}>
          {LEVELS.map(b => <option key={b} value={b}>{b==='A0'?'A0 · Nhập môn':b}</option>)}
        </select></label>)}</div>
      <p>Bậc tự chọn dùng để gợi ý bài. <a className="link" href="#assess">Kiểm tra đầu vào</a></p>
    </section>
    <section className="panel pad stack">
      <h2>Nghe và nói</h2>
      <label className="row">Tốc độ bài nghe<select value={s.settings.rate} onChange={e=>setting({rate:Number(e.target.value)})}>{[0.75,0.9,1,1.15,1.25].map(r=><option value={r} key={r}>{r}×</option>)}</select></label>
      <label className="row">Giọng trình duyệt<select value={s.settings.accent} onChange={e=>setting({accent:e.target.value})}><option value="en-US">Anh Mỹ</option><option value="en-GB">Anh Anh</option></select></label>
      <label className="row">Ưu tiên nhập bằng bàn phím<input type="checkbox" checked={s.settings.inputMode==='typing'} onChange={e=>setting({inputMode:e.target.checked?'typing':'auto'})}/></label>
      <p>Giọng hệ thống phụ thuộc thiết bị. Bản thử dùng giọng Mỹ khi đọc trên máy chủ. Mỗi lần thu cần thao tác của bạn.</p>
    </section>
    <section className="panel pad stack">
      <h2>Sao lưu & khôi phục</h2>
      <p>Tiến độ ở trên trình duyệt này. Để chuyển từ trang cũ, chọn Cài đặt → Export JSON tại đó, sau đó nhập tệp tại đây. Bản sao lưu có thể chứa câu trả lời cũ. Hãy giữ tệp riêng tư.</p>
      <div className="actions"><button className="primary" onClick={()=>exportJSON(s)}><Download/>Xuất bản sao</button>
        <button className="secondary" onClick={undo}>Bản trước khi nhập</button></div>
      <label className="stack"><span className="inline"><Upload size={18}/> Nhập tệp JSON</span><input type="file" accept=".json,application/json" onChange={read}/></label>
      {pending && <div className="notice stack"><b>Thay thế tiến độ hiện tại?</b><span>Tệp có {pending.attempts.length} lượt làm bài, {pending.sessions.length} bài hoàn tất và {Object.keys(pending.srs.cards).length} thẻ. Bản trước khi nhập được lưu riêng.</span>
        <div className="actions"><button className="primary" onClick={apply}>Xác nhận nhập</button><button className="secondary" onClick={()=>setPending(null)}>Hủy</button></div></div>}
      <p role="status">{message}</p>
    </section>
  </div>;
}
