// Hiển thị kết quả chấm & sửa lỗi của AI.
export default function AIFeedback({ fb }) {
  if (!fb) return null;
  return (
    <div className="pop space-y-2 rounded-2xl border-2 border-violet-300 bg-violet-50 p-3 text-sm">
      <div className="flex items-center justify-between">
        <b>✨ AI nhận xét</b>
        {typeof fb.score === 'number' && <span className="rounded-full bg-violet-500 px-2 font-extrabold text-white">{fb.score}/100</span>}
      </div>
      {fb.mistakes?.length ? (
        <ul className="space-y-1">
          {fb.mistakes.map((m, i) => (
            <li key={i}>
              <span className="text-red-600 line-through">{m.wrong}</span> → <span className="font-bold text-leaf-700">{m.right}</span>
              {m.why && <span className="block text-xs opacity-75">{m.why}</span>}
            </li>
          ))}
        </ul>
      ) : <p className="font-bold text-leaf-700">Không có lỗi nào. Tuyệt vời!</p>}
      {fb.corrected && <p><b>Câu đã sửa:</b> {fb.corrected}</p>}
      {fb.natural && <p><b>Cách nói tự nhiên hơn:</b> <i>{fb.natural}</i></p>}
      {fb.tip && <p className="text-xs opacity-80">💡 {fb.tip}</p>}
    </div>
  );
}
