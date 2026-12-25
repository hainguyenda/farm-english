# English Studio · bản xem trước 3.0

## A · Đối chiếu mã nguồn

- `main` ở `baa0533` trùng bản Vite đang chạy trên farm-english.vercel.app. PR #1 còn mở, đầu nhánh `4e24e93` chứa toàn bộ main. Nhánh mới `feature/english-studio` kế thừa PR #1. Cả 37 kiểm thử gốc đạt trước khi sửa.
- Bản 2 có 7 chủ đề A1, 2 A2 và 7 chủ đề chuyển từ bộ cũ sang B1. Kiểm tra cũ chỉ có dữ liệu đến B1. Có sẵn bộ lập lịch ôn tập, kiểm lỗi ngữ pháp, nhật ký học và bốn kịch bản 5 lượt.
- Giữ dữ liệu học và các hàm hữu ích. Thay giao diện trò chơi và kết nối AI bằng luồng học theo kỹ năng và các bộ nhận dạng, đối thoại, đọc giọng độc lập. Không sử dụng Vercel AI Gateway, không yêu cầu khóa từ người học.
- Kiến trúc Preview gồm giao diện React/Vite và dịch vụ riêng trên CPU ngay trong môi trường Cloud. Bản tĩnh có thể dùng bài học, thoại theo mẫu và mô hình trình duyệt nếu đã cài sẵn.

## B · Không gian học tập và bản sao lưu

- Bỏ toàn bộ điều hướng, tài nguyên và logic trò chơi. Thay bằng trang Hôm nay, mục tiêu theo bài, bốn kỹ năng, phòng nói, thẻ ôn và tiến bộ. Cho phép phóng to trang.
- Tách bản lưu 3.0 khỏi khóa cũ. Nhập tệp v1, v2, PR #1 hoặc v3 vào bản nháp, chỉ thay dữ liệu khi xác nhận. Tạo điểm khôi phục. Giữ lịch FSRS đã có, bổ sung từ cũ, giữ lịch sử, cài đặt và thống kê học. Không chuyển API key.
- 26 kiểm thử cho bộ học và dữ liệu. Các trang luyện tập và bộ kiểm thử hội thoại chuyển sang C và D.

## C · Bài học theo kỹ năng

- 29 chủ đề, mỗi chủ đề có bốn hướng luyện và ngữ pháp. A0 (trước A1) có 3, A1 có 7, A2 có 9, B1 có 3, B2 có 3, C1 có 2, C2 có 2. Hai bậc cao là chuyên đề mẫu. Giữ mã nội bộ cũ của 7 bài chuyển tiếp, hiển thị đúng A2.
- Tách số lần làm, số câu đúng độc lập, giọng nói, nhập tay, lượt có hỗ trợ. Không tăng bậc theo số lần bấm. Khảo sát 12 câu tùy chọn chỉ gợi ý A0–B1, có thể bỏ qua từng kỹ năng. Nói và viết dùng mẫu cấu trúc giới hạn.
- Bổ sung nghe trước khi xem lời, suy luận và giải nghĩa, nói đuổi và trả lời mở, viết và viết lại, xem lại lỗi và ôn thẻ theo lịch.
