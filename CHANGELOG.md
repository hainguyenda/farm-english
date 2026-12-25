# English Studio · bản xem trước 3.0

## A · Đối chiếu mã nguồn

- `main` ở `baa0533` trùng bản Vite đang chạy trên farm-english.vercel.app. PR #1 còn mở, đầu nhánh `4e24e93` chứa toàn bộ main. Nhánh mới `feature/english-studio` kế thừa PR #1. Cả 37 kiểm thử gốc đạt trước khi sửa.
- Bản 2 có 7 chủ đề A1, 2 A2 và 7 chủ đề chuyển từ bộ cũ sang B1. Kiểm tra cũ chỉ có dữ liệu đến B1. Có sẵn bộ lập lịch ôn tập, kiểm lỗi ngữ pháp, nhật ký học và bốn kịch bản 5 lượt.
- Giữ dữ liệu học và các hàm hữu ích. Thay giao diện trò chơi và kết nối AI bằng luồng học theo kỹ năng và các bộ nhận dạng, đối thoại, đọc giọng độc lập. Không sử dụng Vercel AI Gateway, không yêu cầu khóa từ người học.
- Kiến trúc Preview gồm giao diện React/Vite và dịch vụ riêng trên CPU ngay trong môi trường Cloud. Bản tĩnh có thể dùng bài học, thoại theo mẫu và mô hình trình duyệt nếu đã cài sẵn.
