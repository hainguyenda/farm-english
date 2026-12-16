import { Sprite, SPRITES } from '../Pixel.jsx';

// Màn chào mừng: chọn cách bắt đầu. Người chơi bản cũ được giữ nguyên toàn bộ nông trại.
export default function Onboarding({ migrated, onBeginner, onPlacement, onTrial }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center">
      <div className="sheet-up pb-safe max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] border-t-4 border-[#e7d3ad] bg-cream px-5 pt-5">
        <div className="flex items-end gap-3">
          <div className="h-20 w-14 shrink-0"><Sprite rows={SPRITES.farmer} className="bob h-full w-full" /></div>
          <div>
            <h1 className="text-2xl font-extrabold">{migrated ? 'Farm English V2 🎉' : 'Chào mừng tới Farm English!'}</h1>
            <p className="text-sm opacity-80">{migrated ? 'Nông trại, vàng, hạt giống và Kho từ của bạn được giữ nguyên.' : 'Học tiếng Anh thật mỗi ngày qua một nông trại nhỏ.'}</p>
          </div>
        </div>
        <div className="mt-3 rounded-2xl bg-white p-3 text-sm leading-relaxed">
          Mới: lộ trình theo trình độ <b>CEFR (A1 → C2)</b>, bài học hằng ngày ưu tiên <b>Nghe & Nói</b>, ôn tập thông minh,
          sổ lỗi cá nhân và màn hình <b>Tiến bộ</b>. Trình độ trong app là <i>ước tính nội bộ</i>, không phải chứng chỉ.
        </div>
        <p className="mt-4 font-extrabold">Bạn muốn bắt đầu thế nào?</p>
        <div className="mt-2 space-y-2">
          <button className="btn-green flex w-full flex-col items-start py-3 text-left" onClick={onPlacement}>
            <span className="text-lg">🧭 Kiểm tra trình độ của tôi</span>
            <span className="text-xs font-normal opacity-90">10–15 phút · Nghe, Nói, Đọc, Viết, Từ vựng & Ngữ pháp · tự điều chỉnh độ khó</span>
          </button>
          <button className="btn-cream flex w-full flex-col items-start py-3 text-left" onClick={onBeginner}>
            <span className="text-lg">🌱 Tôi mới bắt đầu</span>
            <span className="text-xs font-normal opacity-80">Bắt đầu từ A1 – Happy Farm. App sẽ tự ước tính dần khi bạn học.</span>
          </button>
          <button className="btn-cream flex w-full flex-col items-start py-3 text-left" onClick={onTrial}>
            <span className="text-lg">👀 Học thử trước</span>
            <span className="text-xs font-normal opacity-80">Vào chơi ngay với bài A1. Làm bài kiểm tra trình độ lúc nào cũng được (mục 📊 Tiến bộ).</span>
          </button>
        </div>
        <p className="py-3 text-center text-[11px] opacity-60">Phần Nói cần micro. Âm thanh chỉ được nhận diện bởi trình duyệt của bạn; app không lưu bản ghi âm.</p>
      </div>
    </div>
  );
}
