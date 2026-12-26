// Web Speech API: TTS (speechSynthesis) + STT (webkitSpeechRecognition), xử lý các lỗi đặc thù iOS Safari.

// ---------- TTS ----------
let voicesCache = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return [];
  voicesCache = window.speechSynthesis.getVoices();
  return voicesCache;
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

// Ưu tiên giọng chất lượng cao (Enhanced/Premium/Siri) trên iOS.
const PREF = {
  'en-US': { A: ['Samantha', 'Ava', 'Allison', 'Susan', 'Zoe', 'Nicky'], B: ['Alex', 'Tom', 'Evan', 'Aaron', 'Nathan', 'Fred'] },
  'en-GB': { A: ['Serena', 'Kate', 'Stephanie', 'Martha'], B: ['Daniel', 'Oliver', 'Arthur', 'Malcolm'] },
};

function pickVoice(lang, speaker) {
  const voices = voicesCache.length ? voicesCache : loadVoices();
  const inLang = voices.filter((v) => v.lang?.replace('_', '-').startsWith(lang));
  const pool = inLang.length ? inLang : voices.filter((v) => v.lang?.startsWith('en'));
  const names = PREF[lang]?.[speaker] || [];
  const score = (v) => {
    let s = 0;
    const idx = names.findIndex((n) => v.name.includes(n));
    if (idx >= 0) s += 50 - idx;
    if (/premium|enhanced|natural|neural/i.test(v.name)) s += 20;
    if (v.localService) s += 2;
    return s;
  };
  const sorted = [...pool].sort((a, b) => score(b) - score(a));
  if (speaker === 'B') {
    // lấy giọng khác giọng A để phân biệt 2 người
    const a = sorted[0];
    return sorted.find((v) => v !== a && names.some((n) => v.name.includes(n))) || sorted[1] || a;
  }
  return sorted[0];
}

let speakToken = 0;
export function stopSpeaking() {
  speakToken++;
  if (ttsSupported()) window.speechSynthesis.cancel();
}

// lines: [{ s:'A'|'B', t }]. Trả Promise resolve khi đọc xong. Phải gọi từ handler chạm (iOS).
export function speakLines(lines, { lang = 'en-US', rate = 1, onLine, onAudioError } = {}) {
  if (!ttsSupported()) return Promise.reject(new Error('TTS không được hỗ trợ'));
  stopSpeaking();
  const token = ++speakToken;
  const synth = window.speechSynthesis;
  return new Promise((resolve) => {
    let i = 0;
    const next = () => {
      if (token !== speakToken) return resolve(false);
      if (i >= lines.length) return resolve(true);
      const line = lines[i];
      const u = new SpeechSynthesisUtterance(line.t);
      const v = pickVoice(lang, line.s || 'A');
      if (v) u.voice = v;
      u.lang = v?.lang || lang;
      u.rate = Math.max(0.5, Math.min(1.5, rate * 0.95));
      u.pitch = line.s === 'B' && v === pickVoice(lang, 'A') ? 0.8 : 1;
      let done = false;
      const finish = () => { if (done) return; done = true; clearTimeout(guard); i++; setTimeout(next, 280); };
      u.onend = finish;
      u.onerror = () => {
        if (!done && token === speakToken) onAudioError?.();
        finish();
      };
      // iOS đôi khi không bắn onend -> có timer bảo hiểm theo độ dài câu
      const guard = setTimeout(finish, 1500 + (line.t.length * 110) / u.rate);
      onLine?.(i);
      synth.speak(u);
      if (synth.paused) synth.resume();
    };
    next();
  });
}

// ---------- STT ----------
export const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
export const sttSupported = () => !!SR;

export const isStandalone = () =>
  typeof window !== 'undefined' && (window.navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches);

// Tạo phiên nhận diện kiểu "nhấn giữ để nói".
export function createRecognizer({ lang = 'en-US', continuous = true, onInterim, onResult, onError, onEnd }) {
  if (!SR) return null;
  const rec = new SR();
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = continuous; // iOS: giữ phiên tới khi người dùng thả nút
  rec.maxAlternatives = 1;
  let finalText = '';
  let interimText = '';
  let stopped = false;

  rec.onresult = (e) => {
    let interim = '';
    let fin = '';
    for (let i = 0; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) fin += r[0].transcript + ' ';
      else interim += r[0].transcript + ' ';
    }
    finalText = fin.trim();
    interimText = interim.trim();
    onInterim?.((finalText + ' ' + interimText).trim());
  };
  rec.onerror = (e) => {
    const map = {
      'not-allowed': 'Chưa cấp quyền Micro. Vào Cài đặt > Safari > Micro (hoặc bấm "aA" trên thanh địa chỉ > Cài đặt trang web) và chọn Cho phép.',
      'service-not-allowed': 'Nhận diện giọng nói bị tắt. Bật Siri & Đọc chính tả: Cài đặt > Cài đặt chung > Bàn phím > Bật Đọc chính tả.',
      'no-speech': 'Không nghe thấy giọng nói. Hãy nói to và rõ hơn nhé.',
      'audio-capture': 'Không tìm thấy micro.',
      network: 'Lỗi mạng khi nhận diện giọng nói (iOS cần internet).',
      aborted: null,
    };
    const msg = e.error in map ? map[e.error] : `Lỗi micro: ${e.error}`;
    if (msg) onError?.(msg, e.error);
  };
  rec.onend = () => {
    // iOS hay kết thúc mà không có kết quả final -> dùng interim
    const text = (finalText + ' ' + interimText).trim();
    onResult?.(text);
    onEnd?.();
  };

  return {
    start() {
      try { rec.start(); } catch (err) { onError?.('Không thể bật micro: ' + err.message); }
    },
    stop() {
      if (stopped) return; stopped = true;
      try { rec.stop(); } catch { /* ignore */ }
    },
    abort() { try { rec.abort(); } catch { /* ignore */ } },
  };
}
