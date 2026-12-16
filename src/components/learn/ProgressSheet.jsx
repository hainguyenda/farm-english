import { useMemo, useState } from 'react';
import Sheet from '../Sheet.jsx';
import MiniChart from './MiniChart.jsx';
import DailyReport from './DailyReport.jsx';
import { englishLevel, farmLevel, canDoStatus } from '../../engine/profile.js';
import { SKILLS, SKILL_VI, SKILL_ICON, BAND_INFO, canDoFor, CORE_SKILLS } from '../../engine/cefr.js';
import { CONFIDENCE_VI } from '../../engine/skillModel.js';
import { dailySeries, weekCompare, timeTotals, conversationStats, rosieTotals, vocabStats, MIN_N } from '../../engine/analytics.js';
import { topWeaknesses } from '../../engine/mistakes.js';
import { todayKey, addDays } from '../../lib/util.js';

const pct = (x) => (x == null ? '–' : `${Math.round(x * 100)}%`);
const mins = (s) => (s < 60 ? `${Math.round(s)} giây` : `${Math.round(s / 60)} phút`);
const NA = 'Chưa đủ dữ liệu';

function Card({ title, children }) {
  return <div className="rounded-2xl bg-white p-3"><p className="mb-1 font-extrabold">{title}</p>{children}</div>;
}

export default function ProgressSheet({ state, onPlacement, onClose }) {
  const [range, setRange] = useState(7);
  const [showReport, setShowReport] = useState(false);
  const today = todayKey();
  const eng = englishLevel(state.profile);
  const farm = farmLevel(state.farm.exp);
  const band = eng.band || 'A1';

  const series = useMemo(() => {
    if (range <= 30) {
      const s = dailySeries(state.attempts, { days: range, skill: 'listening' });
      return { ...s, points: s.points.map((p) => ({ label: p.date.slice(5).split('-').reverse().join('/'), value: p.rate, n: p.n })) };
    }
    // 90 ngày: gộp theo tuần
    const s = dailySeries(state.attempts, { days: 91, skill: 'listening' });
    const weeks = [];
    for (let w = 0; w < 13; w++) {
      const chunk = s.points.slice(w * 7, w * 7 + 7);
      const n = chunk.reduce((a, p) => a + p.n, 0);
      const ok = chunk.reduce((a, p) => a + (p.rate != null ? p.rate * p.n : 0), 0);
      const counted = chunk.filter((p) => p.rate != null).reduce((a, p) => a + p.n, 0);
      weeks.push({ label: chunk[0].date.slice(5).split('-').reverse().join('/'), value: counted >= 3 ? ok / counted : null, n });
    }
    return { band: s.band, points: weeks, enough: weeks.filter((p) => p.value != null).length >= 2 };
  }, [state.attempts, range]);

  const week = weekCompare(state.attempts, { skill: 'listening' });
  const from7 = addDays(today, -6);
  const t7 = timeTotals(state.time, { from: from7, to: today });
  const rosie = rosieTotals(state.conversations, from7, today);
  const conv = conversationStats(state.attempts, { from: from7, to: today });
  const voc = vocabStats(state.srs.cards);
  const weak = topWeaknesses(state.mistakes, 5);
  const report = state.reports[today];

  // mục tiêu tiếp theo: can-do chưa đạt của kỹ năng cốt lõi yếu nhất trong bậc hiện tại
  const coreSorted = CORE_SKILLS.filter((k) => eng.statuses[k]?.assessed).sort((a, b) => eng.statuses[a].index - eng.statuses[b].index);
  const bandCanDo = canDoFor(band);
  const goal = [...coreSorted, ...CORE_SKILLS].map((k) => bandCanDo.find((c) => c.skill === k && canDoStatus(state.profile.canDo[c.id]) !== 'achieved')).find(Boolean);

  return (
    <Sheet title="📊 Tiến bộ của tôi" subtitle="Chỉ dựa trên bài bạn đã làm – không có dữ liệu giả" onClose={onClose}>
      <div className="space-y-3">
        {/* Levels */}
        <div className="grid grid-cols-2 gap-2">
          <div className="card p-3 text-center">
            <p className="text-[11px] font-bold uppercase opacity-60">English Level</p>
            <p className="text-3xl font-extrabold">{eng.band ? eng.label : '—'}</p>
            <p className="text-xs font-bold">{eng.band ? `${BAND_INFO[eng.band].vi} · ${eng.statusVi}` : 'Chưa xác định'}</p>
            {eng.band && <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#ecdcbc]"><div className="h-full bg-sky-500" style={{ width: `${eng.progress * 100}%` }} /></div>}
          </div>
          <div className="card p-3 text-center">
            <p className="text-[11px] font-bold uppercase opacity-60">Farm Level</p>
            <p className="text-3xl font-extrabold">Lv {farm.level}</p>
            <p className="text-xs font-bold">{farm.into}/{farm.need} EXP</p>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#ecdcbc]"><div className="h-full bg-leaf-500" style={{ width: `${(farm.into / farm.need) * 100}%` }} /></div>
          </div>
        </div>
        <p className="text-[11px] leading-snug opacity-70">{eng.note} Farm Level tăng theo hoạt động chơi; English Level chỉ thay đổi theo kết quả làm bài – không tăng nhờ EXP hay đăng nhập. Level nhỏ (A1.1–A1.10) dùng để theo dõi tiến độ, không phải cấp độ CEFR chính thức.</p>
        {eng.readyForExam && <p className="rounded-xl bg-orange-100 p-2 text-sm">Bạn đã gần đỉnh bậc {eng.band}. Bài thi lên bậc sẽ có ở V2.5 – hiện có thể làm lại bài kiểm tra trình độ.</p>}

        {/* Kỹ năng */}
        <Card title="Kỹ năng">
          <div className="space-y-1.5">
            {SKILLS.map((k) => {
              const st = eng.statuses[k];
              return (
                <div key={k} className="text-sm">
                  <div className="flex justify-between">
                    <span>{SKILL_ICON[k]} {SKILL_VI[k]}</span>
                    <span className="font-bold">{st.assessed ? `${st.label}` : k === 'pronunciation' ? 'Chưa đánh giá' : st.label}{st.assessed && <span className="font-normal opacity-60"> · tin cậy {CONFIDENCE_VI[st.confidence].toLowerCase()}</span>}</span>
                  </div>
                  {st.assessed && <div className="h-1.5 overflow-hidden rounded-full bg-[#ecdcbc]"><div className="h-full bg-sky-400" style={{ width: `${((st.index % 10) / 10) * 100}%` }} /></div>}
                </div>
              );
            })}
          </div>
          <p className="mt-1 text-[11px] opacity-60">Phát âm cần dịch vụ chấm phát âm chuyên dụng (V2.2) – app không đoán điểm phát âm từ chữ.</p>
        </Card>

        {/* Biểu đồ */}
        <Card title="Nghe đúng ngay lần đầu (độc lập)">
          <div className="mb-2 flex rounded-xl bg-[#f1e2c4] p-1">
            {[7, 30, 90].map((d) => <button key={d} onClick={() => setRange(d)} className={`min-h-[36px] flex-1 rounded-lg text-sm font-bold ${range === d ? 'bg-white shadow' : 'opacity-60'}`}>{d} ngày</button>)}
          </div>
          {series.enough
            ? <><MiniChart points={series.points} label="Tỷ lệ nghe đúng ngay lần đầu" /><p className="mt-1 text-[11px] opacity-60">Chỉ tính bài bậc {series.band} (độ khó tương đương), không dùng trợ giúp.</p></>
            : <p className="py-4 text-center text-sm opacity-60">{NA} – cần ít nhất 3 ngày có bài nghe.</p>}
        </Card>

        {/* Tuần này */}
        <Card title="Tuần này">
          <ul className="space-y-1 text-sm">
            <li>👂 Nghe đúng ngay lần đầu: <b>{week.cur.enough ? pct(week.cur.rate) : NA}</b>{week.enough && <> · tuần trước <b>{pct(week.prev.rate)}</b> {week.cur.rate >= week.prev.rate ? '📈' : '📉'}</>}</li>
            {week.cur.assistedN > 0 && <li className="text-xs opacity-70">Bài có trợ giúp (nghe chậm, chia câu, xem chữ…): {week.cur.assistedN} bài – tính riêng.</li>}
            <li>⏱️ Thời gian nghe thực tế: <b>{mins(t7.listenSec)}</b> · nói: <b>{t7.speakSec ? mins(t7.speakSec) : 'chưa có'}</b></li>
            <li>🎤 Trò chuyện với Rosie · <b>{rosie.voice} lượt micro · {rosie.typed} lượt nhập tay</b></li>
            <li>💬 Phản xạ hội thoại bằng giọng nói: <b>{conv.enough ? `${conv.achieved}/${conv.n} đạt (${pct(conv.rate)})` : NA}</b></li>
            <li>🗣️ Cụm từ đã dùng chủ động khi nói: <b>{voc.active}</b> / {voc.total} đang học</li>
            <li>🔁 Thẻ cần ôn hôm nay: <b>{voc.due}</b>{voc.longTerm ? ` · nhớ lâu: ${voc.longTerm}` : ''}</li>
          </ul>
          <p className="mt-1 text-[11px] opacity-60">Luyện với Rosie không làm thay đổi điểm CEFR. So sánh tuần chỉ hiện khi mỗi tuần có ≥ {MIN_N} bài cùng bậc.</p>
        </Card>

        {/* Lỗi thường gặp */}
        <Card title="Lỗi thường gặp (Sổ lỗi)">
          {weak.length ? weak.map((w) => (
            <div key={w.tag} className="border-b border-[#f1e2c4] py-1 text-sm last:border-0">
              <b>{w.vi}</b> <span className="opacity-60">· sai {w.n} lần{w.ok ? `, đúng ${w.ok} lần` : ''}</span>
              {w.ex[0]?.wrong && <p className="text-xs opacity-75">“{w.ex[0].wrong}” → “{w.ex[0].right}”</p>}
            </div>
          )) : <p className="text-sm opacity-60">Chưa có lỗi lặp lại nào.</p>}
          {weak.length > 0 && <p className="mt-1 text-[11px] opacity-60">Các lỗi này được tự động đưa vào phần “Khắc phục” của bài học hôm sau.</p>}
        </Card>

        {/* Mục tiêu & can-do */}
        <Card title={`Mục tiêu ở bậc ${band}`}>
          {goal && <p className="mb-2 rounded-xl bg-sky-50 p-2 text-sm">🎯 Tiếp theo: {goal.vi}</p>}
          <ul className="space-y-1 text-sm">
            {bandCanDo.map((c) => {
              const st = canDoStatus(state.profile.canDo[c.id]);
              return <li key={c.id} className="flex gap-2"><span>{st === 'achieved' ? '✅' : st === 'emerging' ? '🟡' : '⬜'}</span><span className={st === 'none' ? 'opacity-70' : ''}>{c.vi}</span></li>;
            })}
          </ul>
          <p className="mt-1 text-[11px] opacity-60">✅ = làm được độc lập ở checkpoint trong ≥ 2 buổi khác nhau · 🟡 = mới có 1 lần.</p>
        </Card>

        {/* Báo cáo hôm nay */}
        <Card title="Báo cáo hôm nay">
          {report ? (showReport ? <DailyReport report={report} /> : <button className="btn-cream w-full" onClick={() => setShowReport(true)}>Xem báo cáo</button>) : <p className="text-sm opacity-60">Hoàn thành checkpoint cuối buổi để nhận báo cáo.</p>}
        </Card>

        {/* Lịch sử kiểm tra */}
        <Card title="Lịch sử bài kiểm tra">
          {state.tests.length ? [...state.tests].reverse().slice(0, 12).map((t, i) => (
            <div key={i} className="flex justify-between border-b border-[#f1e2c4] py-1 text-sm last:border-0">
              <span>{t.type === 'placement' ? '🧭 Kiểm tra đầu vào' : `🏁 Checkpoint · ${t.themeVi || ''}`}</span>
              <span className="font-bold">{t.type === 'placement' ? (t.band || 'Chưa đủ dữ liệu') : pct(t.score)} <span className="font-normal opacity-60">{t.date.slice(5).split('-').reverse().join('/')}</span></span>
            </div>
          )) : <p className="text-sm opacity-60">Chưa có bài kiểm tra nào.</p>}
          <button className="btn-cream mt-2 w-full" onClick={onPlacement}>🧭 {state.profile.placement ? 'Làm lại bài kiểm tra trình độ' : 'Làm bài kiểm tra trình độ'}</button>
        </Card>
      </div>
    </Sheet>
  );
}
