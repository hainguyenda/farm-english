// CEFR Skill Model: 6 bậc CEFR × 10 level nội bộ = 60 level (chỉ số 0..59).
// Level nội bộ (A1.1 … C2.10) dùng cho gamification & theo dõi tiến độ,
// KHÔNG phải cấp độ CEFR chính thức.

export const BANDS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const BAND_INFO = {
  A1: { en: 'Beginner', vi: 'Mới bắt đầu', region: 'Happy Farm' },
  A2: { en: 'Elementary', vi: 'Sơ cấp', region: 'Riverside Village' },
  B1: { en: 'Intermediate', vi: 'Trung cấp', region: 'Market Town' },
  B2: { en: 'Upper Intermediate', vi: 'Trung cao cấp', region: 'Harbor City' },
  C1: { en: 'Advanced', vi: 'Cao cấp', region: 'International District' },
  C2: { en: 'Proficiency', vi: 'Thành thạo', region: 'World Explorer' },
};
export const MAX_INDEX = 59;

// Kỹ năng được theo dõi độc lập.
export const SKILLS = ['listening', 'speaking', 'reading', 'writing', 'vocabulary', 'grammar', 'pronunciation'];
export const CORE_SKILLS = ['listening', 'speaking', 'reading', 'writing'];
export const SKILL_VI = {
  listening: 'Nghe', speaking: 'Nói', reading: 'Đọc', writing: 'Viết',
  vocabulary: 'Từ vựng', grammar: 'Ngữ pháp', pronunciation: 'Phát âm',
};
export const SKILL_ICON = { listening: '👂', speaking: '🗣️', reading: '📖', writing: '✍️', vocabulary: '🔤', grammar: '🧩', pronunciation: '👄' };

// Trọng số tổng hợp (Listening 35, Speaking 35, Reading 15, Writing 15) – ngưỡng sản phẩm thử nghiệm.
export const OVERALL_WEIGHTS = { listening: 0.35, speaking: 0.35, reading: 0.15, writing: 0.15 };

// Bậc cao nhất app hiện có nội dung + đề đánh giá. Không gắn nhãn cao hơn mức này.
export const CONTENT_CEILING = { practice: 'A2', assessment: 'B1' };

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const bandIndex = (band) => Math.max(0, BANDS.indexOf(band));
export const bandStart = (band) => bandIndex(band) * 10;
export const bandOf = (idx) => BANDS[clamp(Math.floor(idx / 10), 0, 5)];
export const subLabel = (idx) => {
  const i = clamp(Math.floor(idx), 0, MAX_INDEX);
  return `${BANDS[Math.floor(i / 10)]}.${(i % 10) + 1}`;
};
export const levelIndex = (label) => {
  const m = /^([ABC][12])(?:\.(\d{1,2}))?$/.exec(label || '');
  if (!m) return 0;
  return bandStart(m[1]) + clamp((Number(m[2]) || 1) - 1, 0, 9);
};
export const ceilingIndex = (kind = 'assessment') => bandStart(CONTENT_CEILING[kind]) + 9;

// Can-do statements – diễn giải ngắn gọn, tham chiếu CEFR Companion Volume (2020).
// id: <band>-<skill letter><n>.  Dùng cho checkpoint, báo cáo, mục tiêu tiếp theo.
const CD = (band, skill, n, vi) => ({ id: `${band}-${skill[0].toUpperCase()}${n}`, band, skill, vi });
export const CAN_DO = [
  // A1
  CD('A1', 'listening', 1, 'Hiểu lời chào, tên, con số, giờ giấc và giá tiền khi được nói chậm, rõ.'),
  CD('A1', 'listening', 2, 'Hiểu chỉ dẫn và yêu cầu rất ngắn, đơn giản trong tình huống quen thuộc.'),
  CD('A1', 'speaking', 1, 'Chào hỏi, giới thiệu bản thân, nói về thói quen bằng câu đơn giản.'),
  CD('A1', 'speaking', 2, 'Gọi món, mua đồ, hỏi giá bằng những câu ngắn có sẵn.'),
  CD('A1', 'reading', 1, 'Đọc hiểu tin nhắn, biển báo, thực đơn rất ngắn và đơn giản.'),
  CD('A1', 'reading', 2, 'Tìm thông tin cụ thể (giờ, giá, địa điểm) trong đoạn văn ngắn.'),
  CD('A1', 'writing', 1, 'Viết câu ngắn về bản thân, thói quen, sở thích.'),
  CD('A1', 'writing', 2, 'Viết tin nhắn rất ngắn: hẹn giờ, cảm ơn, xin lỗi.'),
  CD('A1', 'vocabulary', 1, 'Dùng được nhóm từ cơ bản: đồ ăn uống, số, giờ, gia đình, nơi chốn.'),
  CD('A1', 'grammar', 1, 'Dùng đúng to be, hiện tại đơn, câu hỏi Yes/No và Wh- cơ bản.'),
  // A2
  CD('A2', 'listening', 1, 'Hiểu ý chính của hội thoại ngắn hằng ngày: mua sắm, chỉ đường, công việc.'),
  CD('A2', 'listening', 2, 'Nghe được thông tin cụ thể trong thông báo, tin nhắn thoại đơn giản.'),
  CD('A2', 'speaking', 1, 'Mua hàng, gọi món, hỏi đường, mô tả thói quen và trải nghiệm ngắn.'),
  CD('A2', 'speaking', 2, 'Trao đổi ngắn về kế hoạch, sắp xếp cuộc hẹn, đưa ra gợi ý.'),
  CD('A2', 'reading', 1, 'Đọc hiểu email, thông báo, quảng cáo ngắn về chủ đề quen thuộc.'),
  CD('A2', 'reading', 2, 'Hiểu trình tự sự kiện trong câu chuyện hoặc hướng dẫn ngắn.'),
  CD('A2', 'writing', 1, 'Viết tin nhắn, ghi chú ngắn về nhu cầu tức thời.'),
  CD('A2', 'writing', 2, 'Viết đoạn văn đơn giản về trải nghiệm, kế hoạch, dùng and/but/because.'),
  CD('A2', 'vocabulary', 1, 'Đủ từ vựng cho giao dịch hằng ngày và chủ đề quen thuộc.'),
  CD('A2', 'grammar', 1, 'Dùng quá khứ đơn, be going to, so sánh hơn ở mức cơ bản.'),
  // B1
  CD('B1', 'listening', 1, 'Hiểu ý chính và chi tiết của lời nói rõ ràng về chủ đề quen thuộc ở công việc, trường học, giải trí.'),
  CD('B1', 'listening', 2, 'Theo dõi được hội thoại dài vừa phải và nhận ra thái độ người nói.'),
  CD('B1', 'speaking', 1, 'Kể lại trải nghiệm, giải thích lý do, trình bày kế hoạch.'),
  CD('B1', 'speaking', 2, 'Xử lý hầu hết tình huống khi đi du lịch, giải quyết vấn đề quen thuộc.'),
  CD('B1', 'reading', 1, 'Hiểu văn bản thực tế về chủ đề quen thuộc, nhận ra lập luận chính.'),
  CD('B1', 'reading', 2, 'Suy luận ý định người viết trong email, thư, bài viết ngắn.'),
  CD('B1', 'writing', 1, 'Viết đoạn văn mạch lạc kể chuyện, mô tả trải nghiệm và cảm xúc.'),
  CD('B1', 'writing', 2, 'Viết email cá nhân, công việc đơn giản để hỏi hoặc truyền đạt thông tin.'),
  CD('B1', 'vocabulary', 1, 'Đủ từ vựng để diễn đạt (có thể vòng vo) phần lớn chủ đề đời sống.'),
  CD('B1', 'grammar', 1, 'Dùng chính xác các cấu trúc phổ biến: hiện tại hoàn thành, câu điều kiện 1, mệnh đề quan hệ cơ bản.'),
  // B2
  CD('B2', 'listening', 1, 'Hiểu hội thoại tự nhiên, lập luận, quan điểm và chi tiết ở nhiều chủ đề.'),
  CD('B2', 'listening', 2, 'Theo dõi được bài nói, podcast, tin tức với tốc độ bình thường.'),
  CD('B2', 'speaking', 1, 'Trình bày và bảo vệ quan điểm, so sánh ưu nhược điểm.'),
  CD('B2', 'speaking', 2, 'Tương tác trôi chảy, tự nhiên với người bản ngữ mà không gây khó cho đôi bên.'),
  CD('B2', 'reading', 1, 'Đọc hiểu bài báo, báo cáo về vấn đề thời sự, nhận ra quan điểm người viết.'),
  CD('B2', 'reading', 2, 'Đọc nhanh văn bản dài để tìm chi tiết liên quan.'),
  CD('B2', 'writing', 1, 'Viết email trang trọng, trình bày quan điểm có lý lẽ.'),
  CD('B2', 'writing', 2, 'Viết bài luận, báo cáo ngắn phân tích ưu nhược điểm.'),
  CD('B2', 'vocabulary', 1, 'Từ vựng rộng, ít lặp lại, dùng được collocation tự nhiên.'),
  CD('B2', 'grammar', 1, 'Kiểm soát ngữ pháp tốt, ít lỗi gây hiểu nhầm.'),
  // C1
  CD('C1', 'listening', 1, 'Hiểu bài nói dài, cấu trúc không rõ ràng, nhận ra hàm ý và sắc thái.'),
  CD('C1', 'listening', 2, 'Hiểu nhiều thành ngữ, cách nói thông tục và giọng vùng miền.'),
  CD('C1', 'speaking', 1, 'Diễn đạt trôi chảy, tự nhiên, linh hoạt cho mục đích xã hội và công việc.'),
  CD('C1', 'speaking', 2, 'Trình bày vấn đề phức tạp, lồng ghép ý phụ và kết luận phù hợp.'),
  CD('C1', 'reading', 1, 'Hiểu văn bản dài, phức tạp, nhận ra sắc thái văn phong.'),
  CD('C1', 'reading', 2, 'Tổng hợp thông tin từ nhiều nguồn văn bản.'),
  CD('C1', 'writing', 1, 'Viết văn bản rõ ràng, cấu trúc tốt về chủ đề phức tạp.'),
  CD('C1', 'writing', 2, 'Điều chỉnh văn phong phù hợp người đọc và mục đích.'),
  CD('C1', 'vocabulary', 1, 'Vốn từ phong phú, dùng thành ngữ và cách diễn đạt tinh tế.'),
  CD('C1', 'grammar', 1, 'Duy trì độ chính xác ngữ pháp cao, lỗi hiếm và khó nhận ra.'),
  // C2
  CD('C2', 'listening', 1, 'Hiểu dễ dàng mọi dạng ngôn ngữ nói, kể cả tốc độ nhanh của người bản ngữ.'),
  CD('C2', 'listening', 2, 'Nắm bắt hàm ý, châm biếm, ẩn ý văn hóa.'),
  CD('C2', 'speaking', 1, 'Diễn đạt chính xác các sắc thái nghĩa tinh tế.'),
  CD('C2', 'speaking', 2, 'Lập luận, thuyết phục, xử lý tranh luận phức tạp một cách tự nhiên.'),
  CD('C2', 'reading', 1, 'Đọc hiểu mọi loại văn bản, kể cả trừu tượng hoặc học thuật.'),
  CD('C2', 'reading', 2, 'Phân tích, đánh giá văn bản và lập luận phức tạp.'),
  CD('C2', 'writing', 1, 'Viết văn bản phức tạp, trôi chảy, văn phong phù hợp.'),
  CD('C2', 'writing', 2, 'Tóm tắt và đánh giá các tác phẩm chuyên môn hoặc văn học.'),
  CD('C2', 'vocabulary', 1, 'Làm chủ từ vựng rất rộng, kể cả thành ngữ và cách nói thông tục.'),
  CD('C2', 'grammar', 1, 'Kiểm soát ngữ pháp nhất quán ngay cả khi tập trung vào ý khác.'),
];
export const CAN_DO_BY_ID = Object.fromEntries(CAN_DO.map((c) => [c.id, c]));
export const canDoFor = (band, skill) => CAN_DO.filter((c) => c.band === band && (!skill || c.skill === skill));
