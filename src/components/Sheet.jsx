import { Close } from './Icons.jsx';

export default function Sheet({ title, subtitle, onClose, children, tone = 'cream' }) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div
        className={`sheet-up w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-t-[28px] border-t-4 border-[#e7d3ad] ${tone === 'cream' ? 'bg-cream' : 'bg-white'} pb-safe`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-inherit px-5 pt-4 pb-2 bg-cream">
          <div>
            <h2 className="text-xl font-extrabold">{title}</h2>
            {subtitle && <p className="text-sm opacity-70">{subtitle}</p>}
          </div>
          <button aria-label="Đóng" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full bg-[#f1e2c4] active:scale-90">
            <Close />
          </button>
        </div>
        <div className="px-5 pb-4">{children}</div>
      </div>
    </div>
  );
}
