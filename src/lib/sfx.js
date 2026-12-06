// Âm thanh hiệu ứng nhẹ bằng Web Audio API. AudioContext chỉ được tạo/resume sau chạm của người dùng (iOS).
let ctx = null;
let enabled = true;

export function setSfxEnabled(v) { enabled = v; }

export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    // iOS: phát 1 buffer im lặng để "mở khóa"
    const b = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = b; src.connect(ctx.destination); src.start(0);
  } catch { /* ignore */ }
}

function tone(freq, start, dur, type = 'sine', vol = 0.12) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime + start);
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}

const SOUNDS = {
  tap: () => tone(660, 0, 0.08, 'triangle', 0.08),
  coin: () => { tone(988, 0, 0.1, 'square', 0.05); tone(1319, 0.08, 0.25, 'square', 0.05); },
  water: () => { [0, 0.07, 0.14].forEach((t, i) => tone(500 - i * 80, t, 0.12, 'sine', 0.1)); },
  plant: () => { tone(330, 0, 0.1, 'triangle'); tone(440, 0.08, 0.15, 'triangle'); },
  success: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.2, 'triangle', 0.1)); },
  fail: () => { tone(300, 0, 0.18, 'sawtooth', 0.05); tone(220, 0.15, 0.25, 'sawtooth', 0.05); },
  grow: () => { tone(392, 0, 0.1); tone(523, 0.07, 0.1); tone(659, 0.14, 0.18); },
};

export function sfx(name) {
  if (!enabled || !ctx) return;
  try { if (ctx.state === 'suspended') ctx.resume(); SOUNDS[name]?.(); } catch { /* ignore */ }
}
