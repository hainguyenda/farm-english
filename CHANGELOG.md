# English Studio 3.0 trên Vercel

- [Bản chạy theo nhánh](https://farm-english-git-feature-english-studio-kai-nguyen1.vercel.app/) · [Hướng dẫn](GUIDE.md) · [Giấy phép](MODELS.md) · [Phương án khôi phục](RELEASE.md).
- Kế thừa PR #2 tại d1995f0. Gói tĩnh chỉ tải mô hình theo yêu cầu. Whisper tiny.en → Qwen2.5 1.5B → Piper LJ Speech chạy bằng CPU của máy người học. Có thể xóa mô hình riêng với bài học. Bổ sung cách ghép nối Qwen3 4B cho máy cá nhân, giới hạn một nguồn, mã dùng một lần và phiên trong RAM.
- Đã bỏ cờ bỏ qua chính sách tự phát khỏi cấu hình Playwright. Thử bản fc6b70f qua link Vercel bằng Chromium cấu hình thông thường, âm thanh đầu vào tổng hợp. Nhập dữ liệu cũ giả lập, ôn thẻ, hoàn thành 4 kỹ năng, từ chối quyền micro và 5 lượt hội thoại thực. Sau khi dừng thu, câu trả lời hiện lần lượt sau 50,3 / 20,4 / 35,7 / 42,3 / 30,1 giây. Phát hết âm thanh sau 56,9 / 27,0 / 48,6 / 55,3 / 38,3 giây. Lượt cuối nhớ đúng London và người chị/em gái. Không thấy yêu cầu đến trang bên ngoài trong 5 lượt sau khi nạp. Không có micro vật lý. Kết quả chỉ mô tả máy thử, tùy thiết bị và mạng.
- Cập nhật sau lần thử trên gồm hướng dẫn khi thiếu dung lượng, thời gian chờ của máy ghép nối, giới hạn luồng Piper và kiểm thử quyền ghép nối.

- Lần thử ở 954ff40 qua URL nhánh, kiểm tra thêm bàn phím, nhập tệp JSON và hoàn tác. Thời gian từ dừng micro đến lúc thực sự bắt đầu phát giọng ở 5 lượt lần lượt là 53,2 / 21,6 / 39,7 / 38,7 / 32,9 giây trên máy thử Vercel. Browser báo 2 CPU logic và RAM 8 GB. Khi kiểm tra máy ghép nối riêng trong lúc chạy nhiều tác vụ, có lần nhận dạng quá hạn 22 giây. Đã tăng giới hạn chờ nhận dạng cho máy ghép nối lên 90 giây như khi chạy AI trong trình duyệt.

## Lịch sử bản thử Cloud trước khi chuyển lên Vercel

Các mô tả máy chủ và số đo bên dưới thuộc bản thử cũ. Xem hướng dẫn trên cùng để sử dụng bản web hiện tại.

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

## D · Phòng luyện nói

- Tách ba bộ xử lý giọng nói, hội thoại và phát âm thanh. Máy chủ Preview dùng Whisper base.en, Qwen3 4B Instruct 2507 và Piper. Xem [nguồn mô hình và cách kiểm tra](server/README.md).
- AI có 8 lựa chọn gồm trò chuyện tự do và 7 tình huống. Cửa sổ hội thoại giữ tối đa 16 cặp gần nhất theo giới hạn ngữ cảnh. Không tự kết thúc ở lượt 5. Gợi ý và dịch chỉ hiện theo yêu cầu.
- Sau từng lượt hoặc cuối buổi có ôn lỗi và luyện lại. Góp ý cuối buổi kiểm tra quy tắc cho mọi câu, tự gọi AI cho câu cuối và cho phép chọn từng câu trước để nhận góp ý sâu.
- 4 kịch bản riêng, 5 lượt mỗi bài. Bản tĩnh kiểm tra mô hình có sẵn trong trình duyệt, không tự cài thêm. Không lén đổi từ AI sang kịch bản khi lỗi.
- Micro bật theo thao tác, khóa khi phát tiếng, tắt khi rời trang. Có nghe lại, tốc độ, tắt tiếng, nhập tay, hủy, thử gửi lại. Không tính điểm phát âm. Chỉ lưu tổng lượt và thời lượng nói.

## E · Kiểm thử và Preview

| Mốc | Thay đổi để duyệt | Trạng thái |
| --- | --- | --- |
| A | Nguồn gốc main, PR #1 và kiến trúc | Đã đối chiếu |
| B | Bỏ trò chơi, giao diện học và dữ liệu | Đã kiểm tra chuyển đổi và khôi phục |
| C | Bài học, khảo sát, ôn tập và tiến bộ | Đã chạy trọn một chủ đề A1 theo cả bốn kỹ năng |
| D | Gia sư nói và kịch bản | Đã chạy 5 lượt với âm thanh đầu vào tổng hợp |
| E | Bản xem trước cá nhân, hướng dẫn và kiểm thử | Chờ duyệt trước khi cân nhắc phát hành |

[Hướng dẫn cho người học](GUIDE.md) · [Máy chủ và nguồn mô hình](server/README.md)

### Nội dung có thể mở từ Lộ trình

| Bậc luyện | Số chủ đề | Ví dụ |
| --- | ---: | --- |
| A0 | 3 | Chào hỏi, mua vé, vị trí đồ vật |
| A1 | 7 | Gọi món, hỏi đường, kể chuyện hôm qua |
| A2 | 9 | Làm quen, sân bay, cuộc gọi, lịch hẹn |
| B1 | 3 | Phỏng vấn, lỡ chuyến, dời buổi họp |
| B2 | 3 | Đề xuất, bồi hoàn, góp ý công việc |
| C1 | 2 | Đánh giá bằng chứng và đàm phán |
| C2 | 2 | Hàm ý mỉa mai, hòa giải lập luận trái ngược |

Tổng cộng 29 chủ đề. Mỗi chủ đề có 4 đường luyện, dùng chung bối cảnh và phần ngữ pháp, không tính thành 116 chủ đề khác nhau. Có 72 câu hỏi nghe, 58 câu hỏi đọc, 29 câu nói đuổi, 47 câu nói mở, 29 đề viết, 29 mục ngữ pháp và 108 mục cụm từ theo bài. Số mục có thể bao gồm từ lặp ở nhiều ngữ cảnh. Phân bậc là định hướng biên soạn, chưa được thẩm định độc lập. C1 và C2 cần mở rộng trước khi có thể gọi là chương trình đầy đủ.

### Kết quả kiểm tra

- Bản build Vite, ESLint, TypeScript cho các tệp JS thuộc jsconfig, 51 kiểm thử Vitest. Mã JavaScript tải đầu khoảng 113 kB sau gzip, tách các màn hình bằng import động. Trọng số mô hình nằm ngoài mã nguồn và gói trình duyệt.
- Lấy các hàm hồ sơ, ôn thẻ và báo cáo từ main ở baa0533, tạo bản lưu có 4 lượt kỹ năng, nhập v3, xuất và nhập lại. Đối chiếu hồ sơ, lịch sử, thẻ, sổ lỗi, bài kiểm tra, kế hoạch, thời gian, báo cáo và loại trường khóa thử. Kiểm tra riêng dữ liệu cũ trong trình duyệt, chọn tệp, hủy và hoàn tác. Chưa sử dụng tiến độ riêng của người học.
- Đã thử trên Chromium với chiều rộng 320, 390 và 1.280 px. Kiểm tràn ngang, thao tác Tab và Enter, quét axe các trang chính ở 390 và 1.280 px. Không khẳng định phù hợp toàn bộ WCAG. Chưa kiểm bằng trình đọc màn hình, iPhone, Android hoặc micro vật lý.
- Ca thoại từ trang chủ dùng nguồn âm thanh nói tổng hợp thay micro phần cứng. MediaRecorder, nhận dạng Whisper, đối thoại Qwen, tạo giọng Piper và sự kiện phát hết âm thanh đều chạy thật. Trong một phiên, lượt 1 nêu London, lượt 2 nói về người chị/em gái, lượt 5 hỏi lại cả hai. Gia sư trả lời “You're visiting London with your sister.” Thời gian chờ riêng model ở 5 lượt là 6,6 / 8,6 / 8,8 / 9,9 / 13,2 giây. Tốc độ thay đổi theo tải và độ dài ngữ cảnh.
- Lỗi quan sát được trong khi thử gồm nghe nhầm Tokyo thành Tokolo, nhầm đại từ và đổi mốc thời gian khi đề xuất viết lại. Đã thêm chỉ dẫn về vai người nói, tách câu cần sửa khỏi câu hỏi và kiểm tra một số mốc thời gian, con số, lỗi ngữ pháp còn sót. Giữ câu gốc hoặc gợi ý theo quy tắc khi phát hiện xung đột. Vẫn có thể sai, đặc biệt với nghĩa hàm ẩn.
- Khi mở đồng thời hai luồng nhận dạng, dịch vụ có thể báo bận 429. Preview dành cho một người, cần đánh giá đồng thời và phương án vận hành trước khi dùng công khai. Không bật cổng AI, tạo khóa hoặc mua dịch vụ. Site chính và PR #1 giữ nguyên.
