const SPEEDS = [0.75, 1, 1.25];
export default function SpeedToggle({ rate, onChange }) {
  return (
    <div className="flex rounded-2xl bg-[#f1e2c4] p-1">
      {SPEEDS.map((r) => (
        <button key={r} onClick={() => onChange(r)} className={`min-h-[40px] min-w-[52px] rounded-xl px-2 text-sm font-bold ${rate === r ? 'bg-white shadow' : 'opacity-60'}`}>
          {r}x
        </button>
      ))}
    </div>
  );
}
