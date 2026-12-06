// Bản đồ làng pixel nhìn từ trên xuống (tự vẽ bằng SVG crispEdges).
import { Sprite, SPRITES } from './Pixel.jsx';

const R = ({ x, y, w, h, f }) => <rect x={x} y={y} width={w} height={h} fill={f} />;

// Toạ độ bản đồ: 100 x 150 đơn vị. Chuyển sang % để đặt phần tử HTML.
export const MAP_W = 100;
export const MAP_H = 150;
export const pos = (x, y, w, h) => ({
  left: `${(x / MAP_W) * 100}%`,
  top: `${(y / MAP_H) * 100}%`,
  ...(w != null ? { width: `${(w / MAP_W) * 100}%` } : {}),
  ...(h != null ? { height: `${(h / MAP_H) * 100}%` } : {}),
});

export function Ground() {
  const tufts = [];
  for (let i = 0; i < 60; i++) {
    const x = (i * 37) % 100;
    const y = (i * 53) % 150;
    tufts.push(<R key={i} x={x} y={y} w={1} h={1} f="#8fd457" />);
  }
  return (
    <svg viewBox="0 0 100 150" preserveAspectRatio="none" shapeRendering="crispEdges" className="absolute inset-0 h-full w-full">
      <R x={0} y={0} w={100} h={150} f="#6cbf3f" />
      {tufts}
      {/* đường đất dọc + ngang */}
      <R x={21} y={0} w={10} h={150} f="#c9a27a" />
      <R x={0} y={79} w={100} h={10} f="#c9a27a" />
      <R x={21} y={0} w={1} h={79} f="#a8835c" />
      <R x={30} y={0} w={1} h={79} f="#a8835c" />
      <R x={0} y={79} w={21} h={1} f="#a8835c" />
      <R x={31} y={79} w={69} h={1} f="#a8835c" />
      <R x={0} y={88} w={21} h={1} f="#a8835c" />
      <R x={31} y={88} w={69} h={1} f="#a8835c" />
      <R x={21} y={89} w={1} h={61} f="#a8835c" />
      <R x={30} y={89} w={1} h={61} f="#a8835c" />
      {[[24, 12], [27, 40], [23, 64], [45, 83], [70, 85], [8, 84], [25, 110], [27, 135]].map(([x, y], i) => (
        <R key={i} x={x} y={y} w={1} h={1} f="#b38d63" />
      ))}
      {/* nền ruộng có hàng rào */}
      <R x={34} y={6} w={64} h={69} f="#5aa834" />
      <R x={34} y={6} w={64} h={1} f="#8a5a2e" />
      <R x={34} y={74} w={64} h={1} f="#8a5a2e" />
      <R x={34} y={6} w={1} h={69} f="#8a5a2e" />
      <R x={97} y={6} w={1} h={69} f="#8a5a2e" />
      {Array.from({ length: 22 }).map((_, i) => (
        <R key={`ft${i}`} x={34 + i * 3} y={5} w={1} h={3} f="#5a3a1e" />
      ))}
      {Array.from({ length: 22 }).map((_, i) => (
        i < 9 || i > 12 ? <R key={`fb${i}`} x={34 + i * 3} y={73} w={1} h={3} f="#5a3a1e" /> : null
      ))}
      {/* ao nước */}
      <R x={62} y={124} w={30} h={18} f="#3d8fd0" />
      <R x={60} y={126} w={34} h={14} f="#3d8fd0" />
      <R x={64} y={122} w={26} h={22} f="#3d8fd0" />
      <R x={66} y={126} w={8} h={1} f="#9fd4f7" />
      <R x={78} y={134} w={6} h={1} f="#9fd4f7" />
    </svg>
  );
}

export function NoticeBoard() {
  return (
    <svg viewBox="0 0 24 20" shapeRendering="crispEdges" className="h-full w-full">
      <R x={3} y={10} w={2} h={10} f="#5a3a1e" />
      <R x={19} y={10} w={2} h={10} f="#5a3a1e" />
      <R x={0} y={1} w={24} h={13} f="#5a3a1e" />
      <R x={1} y={2} w={22} h={11} f="#a87444" />
      <R x={3} y={3} w={7} h={6} f="#fff7e6" />
      <R x={12} y={4} w={8} h={5} f="#ffe28a" />
      <R x={4} y={5} w={5} h={1} f="#b8865a" />
      <R x={4} y={7} w={4} h={1} f="#b8865a" />
      <R x={13} y={6} w={6} h={1} f="#c98d12" />
      <R x={6} y={3} w={1} h={1} f="#e5483b" />
      <R x={15} y={4} w={1} h={1} f="#3d8fd0" />
    </svg>
  );
}

export function SeedStall() {
  return (
    <svg viewBox="0 0 28 24" shapeRendering="crispEdges" className="h-full w-full">
      <R x={2} y={8} w={2} h={14} f="#5a3a1e" />
      <R x={24} y={8} w={2} h={14} f="#5a3a1e" />
      {Array.from({ length: 7 }).map((_, i) => (
        <R key={i} x={i * 4} y={2} w={4} h={7} f={i % 2 ? '#fff7e6' : '#e5483b'} />
      ))}
      <R x={0} y={9} w={28} h={1} f="#a82a1f" />
      {[0, 4, 8, 12, 16, 20, 24].map((x, i) => <R key={`s${i}`} x={x + 1} y={9} w={2} h={1} f={i % 2 ? '#fff7e6' : '#e5483b'} />)}
      <R x={1} y={15} w={26} h={7} f="#a87444" />
      <R x={1} y={15} w={26} h={1} f="#c9955e" />
      <R x={4} y={11} w={5} h={4} f="#e9c58f" />
      <R x={5} y={10} w={3} h={1} f="#b8865a" />
      <R x={11} y={11} w={5} h={4} f="#d8b070" />
      <R x={12} y={10} w={3} h={1} f="#b8865a" />
      <R x={18} y={11} w={5} h={4} f="#e9c58f" />
      <R x={19} y={10} w={3} h={1} f="#b8865a" />
      <R x={6} y={12} w={1} h={1} f="#f28c28" />
      <R x={13} y={12} w={1} h={1} f="#e5483b" />
      <R x={20} y={12} w={1} h={1} f="#f6c234" />
    </svg>
  );
}

export function Well() {
  return (
    <svg viewBox="0 0 20 22" shapeRendering="crispEdges" className="h-full w-full">
      <R x={1} y={1} w={18} h={4} f="#a82a1f" />
      <R x={3} y={0} w={14} h={1} f="#c9453a" />
      <R x={3} y={5} w={2} h={9} f="#5a3a1e" />
      <R x={15} y={5} w={2} h={9} f="#5a3a1e" />
      <R x={5} y={6} w={10} h={1} f="#8a5a2e" />
      <R x={9} y={7} w={1} h={4} f="#5a3a1e" />
      <R x={8} y={10} w={3} h={3} f="#a87444" />
      <R x={1} y={13} w={18} h={8} f="#9a9a9a" />
      <R x={3} y={14} w={14} h={5} f="#2f6fb0" />
      <R x={4} y={15} w={5} h={1} f="#7cc4f5" />
      {[2, 7, 12, 17].map((x) => <R key={x} x={x} y={19} w={3} h={1} f="#7a7a7a" />)}
      <R x={1} y={13} w={18} h={1} f="#c4c4c4" />
    </svg>
  );
}

export function Diner() {
  return (
    <svg viewBox="0 0 40 32" shapeRendering="crispEdges" className="h-full w-full">
      <R x={30} y={0} w={4} h={6} f="#7a7a7a" />
      <R x={0} y={4} w={40} h={12} f="#2f8f8a" />
      <R x={2} y={2} w={36} h={2} f="#3fb0a8" />
      {Array.from({ length: 5 }).map((_, i) => <R key={i} x={0} y={6 + i * 2} w={40} h={1} f="#24736f" />)}
      <R x={2} y={16} w={36} h={15} f="#f1dcb5" />
      <R x={2} y={16} w={36} h={1} f="#c9a27a" />
      <R x={16} y={21} w={8} h={10} f="#8a5a2e" />
      <R x={22} y={26} w={1} h={1} f="#f6c234" />
      <R x={5} y={20} w={8} h={6} f="#5a3a1e" />
      <R x={6} y={21} w={6} h={4} f="#9fd4f7" />
      <R x={27} y={20} w={8} h={6} f="#5a3a1e" />
      <R x={28} y={21} w={6} h={4} f="#9fd4f7" />
      <R x={4} y={27} w={10} h={2} f="#e5483b" />
      <R x={26} y={27} w={10} h={2} f="#e5483b" />
      <R x={0} y={31} w={40} h={1} f="#8a6a4a" />
    </svg>
  );
}

// Trang trí: cây, bụi, hoa
export function Decor() {
  const trees = [[0, 118, 14], [11, 134, 12], [68, 94, 13], [86, 100, 12], [38, 132, 12]];
  const bushes = [[33, 121, 7], [56, 121, 6], [93, 116, 6], [2, 24, 7]];
  const flowers = [[3, 30, 'flower'], [10, 76, 'flowerPink'], [66, 112, 'flower'], [52, 120, 'flowerPink'], [90, 82, 'flower'], [33, 146, 'flower'], [8, 110, 'flower'], [95, 146, 'flowerPink'], [15, 120, 'flowerPink']];
  return (
    <>
      {trees.map(([x, y, s], i) => (
        <div key={`t${i}`} className="pointer-events-none absolute" style={pos(x, y, s, s)}><Sprite rows={SPRITES.tree} className="h-full w-full" /></div>
      ))}
      {bushes.map(([x, y, s], i) => (
        <div key={`b${i}`} className="pointer-events-none absolute" style={pos(x, y, s, s * 0.62)}><Sprite rows={SPRITES.bush} className="h-full w-full" /></div>
      ))}
      {flowers.map(([x, y, k], i) => (
        <div key={`f${i}`} className="pointer-events-none absolute" style={pos(x, y, 3, 3)}><Sprite rows={SPRITES[k]} className="h-full w-full" /></div>
      ))}
    </>
  );
}
