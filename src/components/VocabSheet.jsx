import Sheet from './Sheet.jsx';
import { speakLines } from '../lib/speech.js';
import { Speaker } from './Icons.jsx';

// Kho từ: các từ đã mở khoá khi thu hoạch.
export default function VocabSheet({ vocab, lang, onClose }) {
  const list = [...vocab].reverse();
  return (
    <Sheet title="📒 Kho từ của bạn" subtitle={`${vocab.length} từ đã thu hoạch`} onClose={onClose}>
      {!list.length && <p className="py-8 text-center opacity-70">Chưa có từ nào. Thu hoạch cây chín để mở khoá từ mới nhé!</p>}
      <div className="space-y-2">
        {list.map((v) => (
          <div key={v.w} className="flex items-center gap-3 border-2 border-[#e7d3ad] bg-white p-3">
            <div className="flex-1">
              <p><b className="text-lg">{v.w}</b> <span className="text-xs opacity-60">{v.ipa} · {v.pos}</span></p>
              <p className="text-sm font-bold text-leaf-700">{v.vi}</p>
              <p className="text-xs italic opacity-70">{v.ex}</p>
            </div>
            <button aria-label={`Nghe ${v.w}`} onClick={() => speakLines([{ s: 'A', t: v.w }, { s: 'A', t: v.ex }], { lang, rate: 0.9 })} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-500 text-white active:scale-90"><Speaker s={20} /></button>
          </div>
        ))}
      </div>
    </Sheet>
  );
}
