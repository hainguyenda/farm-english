import { useState } from 'react';
import Sheet from './Sheet.jsx';
import { Sprite, CROP_SPRITE, SPRITES } from './Pixel.jsx';
import { Coin, Seed } from './Icons.jsx';
import { CROPS } from '../lib/game.js';
import { DECOR } from '../data/step2.js';

// Chọn hạt để gieo, hoặc cửa hàng (tab Hạt giống / Trang trí).
export default function SeedSheet({ mode, seeds, gold, decor = {}, onPlant, onBuy, onBuyDecor, onClose }) {
  const [tab, setTab] = useState('seed');
  const shop = mode !== 'plant';
  return (
    <Sheet title={shop ? '🏪 Shop hạt & trang trí' : '🌱 Chọn hạt để gieo'} subtitle={shop ? 'Dùng vàng để mua hạt và đồ trang trí' : 'Gieo xong, tưới nước để cây lớn'} onClose={onClose}>
      {shop && (
        <div className="mb-3 flex rounded-2xl bg-[#f1e2c4] p-1">
          {[['seed', '🌱 Hạt giống'], ['decor', '🎀 Trang trí']].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`min-h-[44px] flex-1 rounded-xl font-bold ${tab === k ? 'bg-white shadow' : 'opacity-60'}`}>{l}</button>
          ))}
        </div>
      )}

      {(!shop || tab === 'seed') && (
        <div className="space-y-3">
          {Object.entries(CROPS).map(([id, c]) => (
            <div key={id} className="card flex items-center gap-3 p-3">
              <div className="grid h-16 w-16 shrink-0 place-items-center border-[3px] border-[#4d2c0f] bg-[#8a5a36]"><Sprite rows={CROP_SPRITE[id]} className="h-11 w-11" /></div>
              <div className="flex-1">
                <p className="font-extrabold">{c.name} <span className="text-sm font-normal opacity-60">({c.en})</span></p>
                <p className="flex items-center gap-1 text-sm"><Seed s={16} /> Có: <b>{seeds[id] || 0}</b> · Bán: {c.sellPrice} <Coin s={14} /></p>
                {id === 'sunflower' && <p className="text-xs opacity-60">Hạt hiếm – nhận thêm ở Bảng tin</p>}
              </div>
              {!shop ? (
                <button className="btn-green" disabled={!seeds[id]} onClick={() => onPlant(id)} style={{ opacity: seeds[id] ? 1 : 0.4 }}>Gieo</button>
              ) : (
                <button className="btn-orange flex items-center gap-1" disabled={gold < c.seedPrice} onClick={() => onBuy(id)} style={{ opacity: gold >= c.seedPrice ? 1 : 0.4 }}>
                  {c.seedPrice} <Coin s={18} />
                </button>
              )}
            </div>
          ))}
          {!shop && Object.values(seeds).every((n) => !n) && (
            <button className="btn-orange w-full" onClick={() => onBuy(null)}>Hết hạt rồi – tới cửa hàng</button>
          )}
        </div>
      )}

      {shop && tab === 'decor' && (
        <div className="space-y-3">
          <p className="text-sm opacity-70">Viết Nhật ký mỗi ngày để kiếm vàng mua đồ trang trí cho nông trại.</p>
          {DECOR.map((d) => (
            <div key={d.id} className="card flex items-center gap-3 p-3">
              <div className="grid h-16 w-16 shrink-0 place-items-center border-[3px] border-[#4d2c0f] bg-[#6cbf3f] p-1">
                <Sprite rows={SPRITES[d.id]} className="max-h-full max-w-full" style={{ height: '100%' }} />
              </div>
              <p className="flex-1 font-extrabold">{d.name}</p>
              {decor[d.id] ? (
                <span className="font-bold text-leaf-700">Đã có ✓</span>
              ) : (
                <button className="btn-orange flex items-center gap-1" disabled={gold < d.price} onClick={() => onBuyDecor(d)} style={{ opacity: gold >= d.price ? 1 : 0.4 }}>
                  {d.price} <Coin s={18} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </Sheet>
  );
}
