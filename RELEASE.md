# Phát hành và khôi phục English Studio 3.0

Bản thử dùng [địa chỉ cố định theo nhánh](https://farm-english-git-feature-english-studio-kai-nguyen1.vercel.app/) của dự án farm-english. Chỉ tài khoản có quyền xem dự án dùng được địa chỉ này. Không chia sẻ mã truy cập và không mở rộng quyền xem. Giữ nhánh feature/english-studio và kiểm tra lại alias sau mỗi bản dựng.

## Kiểm tra trước khi chuyển tên miền

- Bản chính đối chiếu ban đầu ở farm-english.vercel.app là `dpl_BXktf2xMikTCcc3pFknCYBofivWJ`, commit `baa05331721a56b694ac088fdfd66043311f9cf4`. Xác minh lại tên miền và main ngay trước khi đổi. Nếu đã có bản mới hơn, giữ nguyên bản đó và tích hợp thay đổi trước khi kiểm tra lại.
- Xuất JSON từ bản chính trước khi đổi. Tiến độ nằm trên từng trình duyệt và từng địa chỉ web. Cùng địa chỉ, lần mở đầu tạo `english-studio-v3` từ `farm-english-save-v1` và giữ bản gốc. Trên Preview, nhập thủ công theo [hướng dẫn](GUIDE.md). Xuất riêng tiến độ Preview trước khi chuyển. Nhập thay thế dữ liệu, không tự gộp hai lịch sử.
- Kiểm tra lint, typecheck, Vitest, build, thử quyền ghép nối, dùng trình duyệt mặc định chạy trực tiếp từ URL. Bộ thử riêng ở nhánh verify/studio-vercel dùng OIDC cùng dự án trong môi trường Preview. Chỉ đưa mã ứng dụng của PR #2 lên hệ thống chính. Không trộn nhánh kiểm thử hoặc xuất thông tin xác thực.
- Khi có kênh Vercel cho phép tạo bản production chưa gán tên miền, dùng `vercel deploy --prod --skip-domain` từ đúng commit đã kiểm tra. Xác nhận alias chính vẫn trỏ bản cũ. Theo [tài liệu Vercel](https://vercel.com/docs/deployments/promoting-a-deployment), URL production được tạo theo tên dự án và nhóm có thể đổi ngay cả khi hoãn gán các tên miền riêng. Đối chiếu từng tên miền thực tế trước khi tiến hành. Thử chuyển đổi dữ liệu mẫu, bốn kỹ năng, micro, 5 lượt qua đủ mô hình, phát tiếng và các lỗi trên URL vừa tạo. Chỉ chuyển tên miền sau khi đạt điều kiện phát hành. Không dùng triển khai production trực tiếp thay cho bước này.

## Khi phải khôi phục

1. Dừng phát hành tiếp theo. Ghi lại deployment đang phục vụ và xuất bản sao 3.0 trên các thiết bị cần giữ tiến độ. Không xóa dữ liệu trình duyệt.
2. Trong Vercel, chọn dự án farm-english, Deployments, chọn bản production ngay trước lần đổi tên miền, rồi Instant Rollback. Kiểm tra ID với bản đã ghi ở bước chuẩn bị. Nếu vẫn đang dùng Preview, bản chính không cần khôi phục. Để quay lại bản thử trước, triển khai lại đúng commit Preview hoặc tạo commit hoàn tác trên nhánh thử. Không ghi đè lịch sử Git.
3. Kiểm tra tên miền, tải lại trang, xác minh bài cũ và bản lưu gốc. Phiên bản cũ không đọc được các bài làm mới của 3.0. Giữ bản sao mới cho lần quay lại 3.0. Sau rollback, kiểm tra trạng thái tự gán tên miền trước lần phát hành sau.
