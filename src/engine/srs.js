// Spaced Repetition theo FSRS-4.5 (trọng số mặc định), rút gọn cho app.
// Thẻ (card) = một cụm từ/từ vựng. Grade: 1 Again · 2 Hard · 3 Good · 4 Easy.
const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DECAY = -0.5;
const FACTOR = 19 / 81;
const DAY = 86400000;
export const TARGET_RETENTION = 0.9;

const clampD = (d) => Math.min(10, Math.max(1, d));
const initD = (g) => clampD(W[4] - Math.exp(W[5] * (g - 1)) + 1);
export const retrievability = (elapsedDays, S) => Math.pow(1 + (FACTOR * elapsedDays) / S, DECAY);
const intervalFor = (S) => (S / FACTOR) * (Math.pow(TARGET_RETENTION, 1 / DECAY) - 1); // = S khi retention 0.9

export function newCard({ id, en, vi, ex = '', exVi = '', unitId = '', band = 'A1', topic = '', kind = 'phrase' }) {
  return { id, en, vi, ex, exVi, unitId, band, topic, kind, state: 'new', S: 0, D: 0, due: 0, reps: 0, lapses: 0, last: 0, log: [], produced: 0, added: Date.now() };
}

/** Chấm thẻ – trả về thẻ mới. now: ms */
export function review(card, grade, now = Date.now()) {
  const c = { ...card, log: [...(card.log || []), { t: now, g: grade }].slice(-12) };
  const elapsed = c.last ? Math.max(0, (now - c.last) / DAY) : 0;
  if (c.state === 'new' || !c.S) {
    c.S = W[grade - 1];
    c.D = initD(grade);
  } else {
    const R = retrievability(elapsed, c.S);
    const d1 = c.D - W[6] * (grade - 3);
    c.D = clampD(W[7] * initD(4) + (1 - W[7]) * d1);
    if (grade === 1) {
      c.S = Math.min(c.S, W[11] * Math.pow(c.D, -W[12]) * (Math.pow(c.S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)));
      c.lapses += 1;
    } else {
      const hard = grade === 2 ? W[15] : 1;
      const easy = grade === 4 ? W[16] : 1;
      c.S = c.S * (1 + Math.exp(W[8]) * (11 - c.D) * Math.pow(c.S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * hard * easy);
    }
  }
  c.reps += 1;
  c.last = now;
  if (grade === 1) {
    c.state = 'learning';
    c.due = now + 10 * 60000; // học lại sau 10 phút
  } else {
    // bước học: lần đầu nhớ được -> ôn lại sau 1 ngày để luyện nhớ chủ động
    const days = c.state === 'new' || c.state === 'learning' ? 1 : Math.max(1, Math.round(intervalFor(c.S)));
    c.state = 'review';
    c.due = now + days * DAY;
  }
  return c;
}

export const isDue = (card, now = Date.now()) => card.state !== 'new' && card.due <= now;

export function memoryState(card) {
  if (card.state === 'new') return { key: 'new', vi: 'Mới' };
  if (card.state === 'learning') return { key: 'learning', vi: 'Đang học' };
  if (card.S >= 21) return { key: 'long', vi: 'Nhớ lâu' };
  return { key: 'review', vi: 'Đang ghi nhớ' };
}

export const dueCards = (cards, now = Date.now()) =>
  Object.values(cards || {}).filter((c) => isDue(c, now)).sort((a, b) => a.due - b.due);

/** Grade từ kết quả bài ôn: sai -> 1; đúng nhưng có trợ giúp/chậm -> 2; đúng -> 3 */
export function gradeFrom({ correct, assisted }) {
  if (!correct) return 1;
  if (assisted) return 2;
  return 3; // không thưởng Easy chỉ vì trả lời nhanh

}
