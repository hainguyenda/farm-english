import { useState } from 'react';

// Biểu đồ cột một chuỗi (tỷ lệ 0–100%). Chạm vào cột để xem giá trị; có chế độ xem dạng bảng.
// Ngày không đủ dữ liệu hiển thị vạch xám – không nội suy, không tạo dữ liệu giả.
export default function MiniChart({ points, label }) {
  const [sel, setSel] = useState(null);
  const [table, setTable] = useState(false);
  const W = 320, H = 120, pad = 22;
  const n = points.length;
  const bw = (W - pad) / n;
  const barW = Math.max(2, bw - 2); // khe 2px giữa các cột
  const y = (v) => H - 14 - v * (H - 24);
  const s = sel != null ? points[sel] : null;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={label}>
        {[0, 0.5, 1].map((g) => (
          <g key={g}>
            <line x1={pad} x2={W} y1={y(g)} y2={y(g)} stroke="#5a3a22" strokeOpacity="0.12" />
            <text x={pad - 4} y={y(g) + 3} fontSize="8" textAnchor="end" fill="#5a3a22" fillOpacity="0.6">{g * 100}%</text>
          </g>
        ))}
        {points.map((p, i) => {
          const x = pad + i * bw + 1;
          if (p.value == null) return <rect key={i} x={x} y={y(0) - 1} width={barW} height={2} fill="#5a3a22" fillOpacity="0.15" onClick={() => setSel(i)} />;
          const top = y(p.value);
          const h = Math.max(2, y(0) - top);
          const r = Math.min(4, barW / 2);
          return (
            <g key={i} onClick={() => setSel(i)} style={{ cursor: 'pointer' }}>
              <rect x={x - 1} y={0} width={bw} height={H} fill="transparent" />
              <path d={`M${x},${y(0)} v${-(h - r)} q0,${-r} ${r},${-r} h${barW - 2 * r} q${r},0 ${r},${r} v${h - r} z`} fill={sel === i ? '#3f8f2a' : '#6cbf3f'} />
            </g>
          );
        })}
        <text x={pad} y={H - 2} fontSize="8" fill="#5a3a22" fillOpacity="0.6">{points[0]?.label}</text>
        <text x={W} y={H - 2} fontSize="8" textAnchor="end" fill="#5a3a22" fillOpacity="0.6">{points[n - 1]?.label}</text>
      </svg>
      <div className="flex items-center justify-between text-xs">
        <span className="opacity-80">{s ? `${s.label}: ${s.value == null ? 'chưa đủ dữ liệu' : `${Math.round(s.value * 100)}%`} (${s.n} bài)` : 'Chạm vào cột để xem chi tiết'}</span>
        <button className="underline opacity-70" onClick={() => setTable((t) => !t)}>{table ? 'Ẩn bảng' : 'Xem dạng bảng'}</button>
      </div>
      {table && (
        <table className="mt-1 w-full text-xs">
          <thead><tr className="opacity-60"><th className="text-left">Thời gian</th><th className="text-right">Đúng lần đầu</th><th className="text-right">Số bài</th></tr></thead>
          <tbody>{points.filter((p) => p.n > 0).map((p) => <tr key={p.label}><td>{p.label}</td><td className="text-right">{p.value == null ? '–' : `${Math.round(p.value * 100)}%`}</td><td className="text-right">{p.n}</td></tr>)}</tbody>
        </table>
      )}
    </div>
  );
}
