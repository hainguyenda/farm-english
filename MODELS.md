# Mô hình và quyền sử dụng

Ứng dụng web không chứa trọng số, khóa API hoặc máy chủ suy luận công khai. Mô hình chỉ được tải sau khi người học chọn chức năng đó. Không có cổng AI tính phí. Dung lượng tải, điện và tài nguyên máy người học vẫn cần được tính đến.

| Thành phần | Nguồn đã kiểm tra | Giấy phép theo nhà cung cấp |
| --- | --- | --- |
| Hội thoại trong trình duyệt | [Qwen2.5 1.5B Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/tree/91cad51170dc346986eccefdc2dd33a9da36ead9), Q4_K_M | Apache 2.0 |
| Chuyển giọng nói thành chữ trong trình duyệt | [Whisper tiny.en ONNX](https://huggingface.co/onnx-community/whisper-tiny.en/tree/794207fec2761281fe63a23a94b7e9f53a4efbc1) | Apache 2.0 theo thẻ ONNX, [Whisper gốc](https://github.com/openai/whisper) MIT |
| Hội thoại trên máy ghép nối | [Qwen3 4B Instruct 2507 GGUF](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF), Q4_K_M | Apache 2.0 |
| Nhận dạng trên máy ghép nối | [Whisper base.en](https://huggingface.co/Systran/faster-whisper-base.en) | MIT |
| Giọng đọc trên cả hai | [Piper voices](https://huggingface.co/rhasspy/piper-voices) và [thẻ giọng LJ Speech medium](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD) | Kho MIT. [Dữ liệu LJ Speech](https://keithito.com/LJ-Speech-Dataset/) do tác giả công bố thuộc phạm vi công cộng |
| Tách âm vị | [Piper WASM 1.0.0](https://www.npmjs.com/package/@diffusionstudio/piper-wasm/v/1.0.0) tải riêng qua jsDelivr | [eSpeak NG](https://github.com/espeak-ng/espeak-ng) sử dụng GPL 3.0 trở lên. Không đóng gói tệp thực thi hay dữ liệu của bộ tách âm vị vào Vercel |
| Thư viện | [Wllama](https://github.com/ngxson/wllama), [ONNX Runtime](https://github.com/microsoft/onnxruntime), [piper-tts-web](https://github.com/Mintplex-Labs/piper-tts-web), [Transformers.js](https://github.com/huggingface/transformers.js) | Ba thư viện đầu MIT, Transformers.js Apache 2.0 |

Không sử dụng lại Lessac trong trình tải mới vì [giấy phép dữ liệu nguồn](https://www.cstr.ed.ac.uk/projects/blizzard/2013/lessac_blizzard2013/license.html) có điều kiện nghiên cứu. Chưa đánh giá việc bán sản phẩm hay phân phối lại bộ cài hoặc giọng đọc đóng gói. Các gói Python, kể cả [Piper](https://github.com/OHF-Voice/piper1-gpl), được cài từ nguồn trên máy cá nhân, không phát hành kèm bản web.

## Dữ liệu gửi đi

Khi cài bản chạy trong trình duyệt, nhà cung cấp tệp nhận các yêu cầu tải từ thiết bị. Qwen, Whisper và Piper sau đó suy luận tại chỗ. Giọng đọc và hội thoại không được đưa vào bộ nhớ đệm của mô hình. Có thể ngắt kết nối và xóa mô hình ở Phòng luyện nói. Xóa dữ liệu toàn bộ website cũng xóa tiến độ, nên hãy xuất bản sao trước.

Khi ghép máy, giọng nói và văn bản được xử lý bởi dịch vụ trên chính máy tính đó. Kết nối chỉ mở sau khi nhập mã. Không chuyển tiếp ra mạng LAN. Các tính năng giọng nói có sẵn của trình duyệt khi chưa kết nối AI có thể sử dụng dịch vụ của nhà cung cấp trình duyệt.
