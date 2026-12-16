// Báo cáo cá nhân sau buổi học – mọi dòng đều sinh từ dữ liệu làm bài thật.
const Section = ({ title, items, empty }) => (
  <div className="rounded-2xl bg-white p-3">
    <p className="font-extrabold">{title}</p>
    {items?.length ? (
      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>
    ) : <p className="mt-1 text-sm opacity-60">{empty}</p>}
  </div>
);

export default function DailyReport({ report }) {
  if (!report || report.empty) return <p className="rounded-2xl bg-white p-4 text-center opacity-70">Chưa đủ dữ liệu để tạo báo cáo hôm nay.</p>;
  const s = report.stats;
  return (
    <div className="space-y-2">
      {report.coach?.length > 0 && <div className="card p-3 text-sm leading-relaxed">🧑‍🌾 {report.coach.join(' ')}</div>}
      <div className="grid grid-cols-2 gap-2 text-center text-sm">
        {[['Bài đã làm', s.items], ['Nghe thực tế', s.listen], ['Nói thực tế', s.speak], ['Nghe đúng ngay lần đầu', s.listenFirst], ['Checkpoint', s.checkpoint]].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white p-2"><p className="text-[11px] opacity-60">{k}</p><p className="font-extrabold">{v}</p></div>
        ))}
      </div>
      <Section title="📘 Hôm nay học được" items={report.learned} empty="—" />
      <Section title="✅ Làm tốt" items={report.good} empty="Chưa đủ dữ liệu (cần làm mỗi dạng ít nhất 2 lần)." />
      <Section title="🔧 Cần cải thiện" items={report.improve} empty="Không có điểm yếu rõ rệt hôm nay." />
      <Section title="🏅 Làm được độc lập (không trợ giúp)" items={report.independent} empty="Chưa có – hoàn thành checkpoint không dùng trợ giúp để ghi nhận." />
      <Section title="➡️ Ngày mai" items={report.tomorrow} empty="—" />
    </div>
  );
}
