import Sheet from './Sheet.jsx';
import Plant from './Plant.jsx';
import { Coin, Seed } from './Icons.jsx';
import { CROPS } from '../lib/game.js';

// Chọn hạt để gieo (plotIndex != null) hoặc mua hạt ở cửa hàng.
export default function SeedSheet({ mode, seeds, gold, onPlant, onBuy, onClose }) {
  return (
    <Sheet title={mode === 'plant' ? '🌱 Chọn hạt để gieo' : '🏪 Cửa hàng hạt giống'} subtitle={mode === 'plant' ? 'Gieo xong, tưới nước để cây lớn' : 'Dùng vàng để mua hạt'} onClose={onClose}>
      <div className="space-y-3">
        {Object.entries(CROPS).map(([id, c]) => (
          <div key={id} className="card flex items-center gap-3 p-3">
            <div className="h-16 w-16 shrink-0 rounded-2xl bg-[#c99a6b]/40"><Plant crop={id} stage={3} /></div>
            <div className="flex-1">
              <p className="font-extrabold">{c.name} <span className="text-sm font-normal opacity-60">({c.en})</span></p>
              <p className="flex items-center gap-1 text-sm"><Seed s={16} /> Có: <b>{seeds[id] || 0}</b> · Bán: {c.sellPrice} <Coin s={14} /></p>
            </div>
            {mode === 'plant' ? (
              <button className="btn-green" disabled={!seeds[id]} onClick={() => onPlant(id)} style={{ opacity: seeds[id] ? 1 : 0.4 }}>Gieo</button>
            ) : (
              <button className="btn-orange flex items-center gap-1" disabled={gold < c.seedPrice} onClick={() => onBuy(id)} style={{ opacity: gold >= c.seedPrice ? 1 : 0.4 }}>
                {c.seedPrice} <Coin s={18} />
              </button>
            )}
          </div>
        ))}
        {mode === 'plant' && Object.values(seeds).every((n) => !n) && (
          <button className="btn-orange w-full" onClick={() => onBuy(null)}>Hết hạt rồi – tới cửa hàng</button>
        )}
      </div>
    </Sheet>
  );
}
