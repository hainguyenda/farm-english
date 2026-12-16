// Bộ vẽ pixel-art: mỗi sprite là mảng chuỗi, mỗi ký tự là 1 pixel ('.' = trong suốt).
const PAL = {
  g: '#7dcb45', G: '#3f8a2a', s: '#2f6b22',
  o: '#f28c28', O: '#c45f10',
  r: '#e5483b', R: '#a82a1f',
  y: '#f6c234', Y: '#c98d12', n: '#7a4a1e',
  c: '#e9c58f', C: '#b8865a',
  k: '#2b1a10', w: '#ffffff', p: '#ffd9b8', P: '#e8b48f',
  h: '#f3d27a', H: '#c49a3a',
  b: '#5aa0e0', B: '#2f6fb0', j: '#3d5a8a',
  u: '#8a5a2e', U: '#5a3a1e', e: '#a45a2a',
  t: '#4fa83a', T: '#2f7a2a', v: '#226022',
  l: '#ffb7c5', m: '#d9d9d9', M: '#9a9a9a', q: '#4fb3f0', Q: '#1f7fc0',
};

export function Sprite({ rows, className = '', style, flip }) {
  const h = rows.length;
  const w = rows[0].length;
  const rects = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < w) {
      const ch = row[x];
      if (ch === '.' || !PAL[ch]) { x++; continue; }
      let len = 1;
      while (x + len < w && row[x + len] === ch) len++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={len} height={1} fill={PAL[ch]} />);
      x += len;
    }
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" className={className} style={{ ...style, transform: flip ? 'scaleX(-1)' : undefined }}>
      {rects}
    </svg>
  );
}

export const SPRITES = {
  seed: [
    '..........',
    '..........',
    '..........',
    '..........',
    '..........',
    '..........',
    '...c..c...',
    '..cCc.Cc..',
    '....c.....',
    '..........',
  ],
  sprout: [
    '..........',
    '..........',
    '..........',
    '..........',
    '...g..g...',
    '..ggg.gg..',
    '...gGgG...',
    '....GG....',
    '....s.....',
    '..........',
  ],
  growing: [
    '..........',
    '....g.....',
    '...ggg.g..',
    '.g..gGggg.',
    '.ggGgG.G..',
    '..gGgsG...',
    '...GsGgg..',
    '....s.gg..',
    '....s.....',
    '..........',
  ],
  carrot: [
    '...g..g...',
    '..ggggg.g.',
    '...gGgGgg.',
    '....GGG...',
    '...oooo...',
    '...oOoo...',
    '....ooO...',
    '....oo....',
    '.....o....',
    '..........',
  ],
  tomato: [
    '....gG....',
    '..gGgsgg..',
    '.grrgsrrg.',
    '.rrRgsrRr.',
    '.rRrGsrrG.',
    '..rgGsGrr.',
    '.grrGs.rR.',
    '.rRr.s.g..',
    '.....s....',
    '..........',
  ],
  sunflower: [
    '...yyyy...',
    '..yYnnYy..',
    '..ynnnny..',
    '..yYnnYy..',
    '...yyyy...',
    '....s..g..',
    '..g.s.gg..',
    '.ggGs.G...',
    '....s.....',
    '..........',
  ],
  farmer: [
    '...hhhh...',
    '..HhhhhH..',
    '.HHHHHHHH.',
    '...pppp...',
    '...kppk...',
    '...pPPp...',
    '....pp....',
    '..bbbbbb..',
    '.pbBbbBbp.',
    '.pbbbbbbp.',
    '..jjjjjj..',
    '..jj..jj..',
    '..jj..jj..',
    '..kk..kk..',
  ],
  vendor: [
    '..eeeeee..',
    '.eeeeeeee.',
    '.eppppppe.',
    '.ekppppke.',
    '..pplppl..',
    '...pPPp...',
    '....pp....',
    '..rrrrrr..',
    '.prwwwwrp.',
    '.prwwwwrp.',
    '..rwwwwr..',
    '..jj..jj..',
    '..jj..jj..',
    '..kk..kk..',
  ],
  tree: [
    '....tttt....',
    '..tttTtttt..',
    '.ttTttttTtt.',
    'tttttTttttTt',
    'tTtttttTtttt',
    'ttttTtttttTt',
    '.tTtttTtttt.',
    '..tttttttT..',
    '...vttttv...',
    '.....UU.....',
    '.....UU.....',
    '....UUUU....',
  ],
  bush: [
    '..tttt..',
    '.ttTtttt',
    'tttttTtt',
    'tTtttttt',
    '.vttttv.',
  ],
  cat: [
    '.k...k..',
    '.kok.ko.',
    '.ooooook',
    '.okoko.k',
    '..oPoo.k',
    '.oooooko',
    '.oo..oo.',
  ],
  dog: [
    '.UU......',
    'UhhU.....',
    'UkhhU....',
    '.hhhhhhh.',
    '..hhhhhhU',
    '..hhhhhh.',
    '..h.h.hh.',
    '..k.k.kk.',
  ],
  scarecrow: [
    '...hhhh...',
    '..HhhhhH..',
    '.HHHHHHHH.',
    '...cccc...',
    '...kcck...',
    '...cRRc...',
    'UUrrrrrrUU',
    'U.rbrrbr.U',
    '..rrrrrr..',
    '..bbbbbb..',
    '....UU....',
    '....UU....',
    '....UU....',
    '...UUUU...',
  ],
  lantern: [
    '.U.',
    'rrr',
    'ryr',
    'ryr',
    'rrr',
    '.U.',
    '.U.',
    '.U.',
    'UUU',
  ],
  flowerbed: [
    '.l.y.w.l.y.w.l',
    'lylyywlwlylyyw',
    'gGgGgGgGgGgGgG',
    'UUUUUUUUUUUUUU',
    'uuuuuuuuuuuuuu',
  ],
  diary: [
    '..UUUUUUUU..',
    '.UuuuuuuuuU.',
    '.UwwwwwwwwU.',
    '.UwkkkkkkwU.',
    '.UwwwwwwwwU.',
    '.UwkkkkwwwU.',
    '.UwwwwwwwwU.',
    '.UUUUUUUUUU.',
    'uuuuuuuuuuuu',
    'UUUUUUUUUUUU',
    '.U........U.',
    '.U........U.',
  ],
  flower: [
    '.w.',
    'wyw',
    '.w.',
  ],
  flowerPink: [
    '.l.',
    'lyl',
    '.l.',
  ],
};

export const CROP_SPRITE = { carrot: SPRITES.carrot, tomato: SPRITES.tomato, sunflower: SPRITES.sunflower };
export const STAGE_SPRITE = [SPRITES.seed, SPRITES.sprout, SPRITES.growing];

// Biển gỗ kiểu pixel
export function Sign({ children, className = '', style }) {
  return (
    <span
      className={`pointer-events-none absolute z-[3] whitespace-nowrap border-2 border-[#4d2c0f] bg-[#b07a45] px-1.5 py-[1px] text-[10px] font-extrabold leading-tight text-[#fff7e6] shadow-[2px_2px_0_rgba(0,0,0,.3)] ${className}`}
      style={{ fontFamily: 'ui-monospace, Menlo, monospace', ...style }}
    >
      {children}
    </span>
  );
}
