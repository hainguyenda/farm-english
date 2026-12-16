// Personal Mistake Bank: gom lỗi theo "tag" để Learning Engine đưa vào bài hôm sau.
export const TAGS = {
  gist: { vi: 'Nắm ý chính khi nghe', skill: 'listening' },
  detail: { vi: 'Nghe chi tiết', skill: 'listening' },
  inference: { vi: 'Suy luận cảm xúc / ý định người nói', skill: 'listening' },
  numbers: { vi: 'Nghe số đếm', skill: 'listening' },
  'num-teen-ty': { vi: 'Phân biệt -teen / -ty (13 ≠ 30)', skill: 'listening' },
  price: { vi: 'Nghe giá tiền', skill: 'listening' },
  time: { vi: 'Nghe giờ giấc, ngày tháng', skill: 'listening' },
  place: { vi: 'Nghe địa điểm, chỉ đường', skill: 'listening' },
  'connected-speech': { vi: 'Nối âm, âm yếu, dạng rút gọn', skill: 'listening' },
  dictation: { vi: 'Nghe chép chính tả', skill: 'listening' },
  'be-verb': { vi: 'Động từ to be (am / is / are)', skill: 'grammar' },
  'third-person-s': { vi: 'Thêm -s cho động từ với he / she / it', skill: 'grammar' },
  'present-simple': { vi: 'Thì hiện tại đơn', skill: 'grammar' },
  'past-simple': { vi: 'Thì quá khứ đơn', skill: 'grammar' },
  'going-to': { vi: 'Kế hoạch với be going to / will', skill: 'grammar' },
  'present-perfect': { vi: 'Thì hiện tại hoàn thành (have + V3)', skill: 'grammar' },
  comparative: { vi: 'So sánh hơn', skill: 'grammar' },
  conditional: { vi: 'Câu điều kiện', skill: 'grammar' },
  possessive: { vi: 'Tính từ sở hữu (my / your …)', skill: 'grammar' },
  article: { vi: 'Mạo từ a / an / the', skill: 'grammar' },
  plural: { vi: 'Danh từ số nhiều, some / any', skill: 'grammar' },
  'prep-time': { vi: 'Giới từ thời gian (at / on / in)', skill: 'grammar' },
  'prep-place': { vi: 'Giới từ nơi chốn', skill: 'grammar' },
  'question-form': { vi: 'Cấu trúc câu hỏi', skill: 'grammar' },
  'word-order': { vi: 'Trật tự từ trong câu', skill: 'grammar' },
  'polite-request': { vi: 'Yêu cầu lịch sự (Could I…? / I’d like…)', skill: 'speaking' },
  'vocab-meaning': { vi: 'Nghĩa từ / cụm từ', skill: 'vocabulary' },
  collocation: { vi: 'Kết hợp từ tự nhiên', skill: 'vocabulary' },
  'task-incomplete': { vi: 'Trả lời chưa đúng trọng tâm câu hỏi', skill: 'speaking' },
  'too-short': { vi: 'Câu trả lời quá ngắn', skill: 'speaking' },
  'reading-detail': { vi: 'Tìm thông tin khi đọc', skill: 'reading' },
  'reading-inference': { vi: 'Suy luận khi đọc', skill: 'reading' },
  spelling: { vi: 'Chính tả', skill: 'writing' },
};
export const tagVi = (t) => TAGS[t]?.vi || t;

const DAY = 86400000;

/** Ghi nhận lỗi / lần đúng cho các tag. entry: {wrong?, right?, why?} */
export function recordTags(bank, { tags = [], correct, date, example }) {
  if (!tags.length) return bank;
  const next = { ...bank };
  for (const t of tags) {
    const cur = next[t] || { n: 0, ok: 0, last: null, lastOk: null, ex: [] };
    if (correct) next[t] = { ...cur, ok: cur.ok + 1, lastOk: date };
    else next[t] = { ...cur, n: cur.n + 1, last: date, ex: example ? [example, ...cur.ex].slice(0, 3) : cur.ex };
  }
  return next;
}

/** Điểm ưu tiên khắc phục: lỗi gần đây nặng hơn, các lần làm đúng sau đó giảm dần. */
export function weaknessScore(m, now = Date.now()) {
  if (!m || !m.n) return 0;
  const days = m.last ? (now - new Date(m.last).getTime()) / DAY : 30;
  const recency = Math.exp(-days / 10);
  return Math.max(0, (m.n - 0.6 * m.ok) * (0.4 + recency));
}

export function topWeaknesses(bank, limit = 3, now = Date.now()) {
  return Object.entries(bank || {})
    .map(([tag, m]) => ({ tag, vi: tagVi(tag), score: weaknessScore(m, now), n: m.n, ok: m.ok, ex: m.ex || [] }))
    .filter((x) => x.score > 0.3)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
