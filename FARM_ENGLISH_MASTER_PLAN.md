# FARM ENGLISH – MASTER PLAN

> Tài liệu sống. Cập nhật sau **mỗi phiên bản**. Mọi phiên bản sau kế thừa kiến trúc ở đây.
> Tiêu chuẩn quan trọng nhất: **người học nghe hiểu và nói được những câu, tình huống mà trước đây họ chưa làm được.**

Nền tảng V2.0 đã lên production. Nhánh `feat/rosie-speaking` bổ sung hội thoại nhiều lượt với Rosie.

---

## 1. Tầm nhìn

Farm English là PWA học tiếng Anh dạng game nông trại pixel 2D cho người Việt.
Nông trại là **động lực**, lộ trình học là **xương sống**:

- Ba loại level **tách biệt hoàn toàn**:
  - **Farm Level**: tăng từ EXP chơi game.
  - **English Level**: chỉ đổi theo bằng chứng làm bài, không tăng nhờ EXP, đăng nhập hay lặp lại bài dễ.
  - **Skill Level**: theo từng kỹ năng.
- Thang **CEFR**: A1 → C2, mỗi band chia 10 level nội bộ (A1.1 … C2.10), tổng 60 level.
  - Level nhỏ chỉ để theo dõi tiến độ, **không phải** cấp độ CEFR chính thức.
  - Kết quả luôn ghi rõ là “ước tính”.
- 7 kỹ năng: Listening, Speaking, Reading, Writing, Vocabulary, Grammar, Pronunciation.
- Ưu tiên khoảng **70% thời lượng cho Nghe + Nói**.

## 2. Lộ trình phiên bản

| Phiên bản | Nội dung | Trạng thái |
|---|---|---|
| **V2.0 Foundation** | Mô hình CEFR/skill, kiểm tra đầu vào, lộ trình hằng ngày, SRS, Sổ lỗi, checkpoint, báo cáo, Tiến bộ, nội dung A1 7 ngày + mẫu A2 | **Xong (nhánh riêng)** |
| V2.1 Listening | Đủ 11 dạng bài nghe (thêm sequencing, true/false, note-taking, gist dài, nghe giọng khác), audio thật (thu sẵn hoặc TTS server), shadowing theo cụm | Chưa làm |
| V2.2 Speaking | 6 chế độ nói, ghi âm có xin phép, nghe lại và xóa bản ghi, **dịch vụ chấm phát âm thật** (Azure Pronunciation Assessment / SpeechAce …), rubric đầy đủ | Chưa làm |
| V2.3 AI Conversation | NPC hội thoại nhiều lượt, **backend proxy giữ API key phía server**, giới hạn chi phí, nhật ký an toàn | Đã có hội thoại, giới hạn theo từng instance |
| V2.4 Smart Memory | Tối ưu tham số FSRS theo người học, ôn theo ngữ cảnh, sinh bài từ Sổ lỗi | Chưa làm |
| V2.5 Assessment | Kiểm tra tuần, kiểm tra cuối level, bài thi lên band (ngưỡng nội bộ: tổng 80, L75, S75, R65, W65), ngân hàng câu hỏi assessmentOnly lớn hơn | Chưa làm |
| V2.6 World | Vùng đất theo band (A1 Happy Farm → C2 World Explorer), công trình mở theo can-do, NPC theo vùng | Chưa làm |
| V2.7 Content | Đủ nội dung A2 → B2, công cụ soạn nội dung, kiểm duyệt bởi người | Chưa làm |

## 3. Kiến trúc (V2.0)

```
src/
  engine/            # logic thuần (không React), có unit test
    cefr.js          # band, 60 level, 60 can-do statements (tham chiếu CEFR Companion Volume)
    skillModel.js    # theta/skill theo mô hình logistic kiểu Elo/Rasch, độ tin cậy, nhãn có giới hạn bằng chứng
    profile.js       # defaultProfile/defaultLearn, farmLevel, englishLevel, applyAttempt (ghi MỌI lượt làm)
    lessonEngine.js  # buildPlan / rebuildPlan: lộ trình hằng ngày, phân bổ thời gian, mới/ôn/điểm yếu, adaptive offset
    placement.js     # kiểm tra đầu vào thích ứng (staircase), kết quả, kế hoạch 7 ngày
    srs.js           # FSRS-4.5 (trọng số mặc định)
    mistakes.js      # Sổ lỗi: 33 thẻ lỗi, điểm yếu có suy giảm theo thời gian
    grading.js       # chấm theo luật (không AI): choice, dictation, repeat, quick response, lỗi hay gặp của người Việt
    analytics.js     # số liệu Tiến bộ (tỷ lệ đúng lần đầu độc lập/có trợ giúp, chuỗi ngày, thời gian…)
    report.js        # báo cáo ngày, chỉ từ dữ liệu thật
  content/           # nội dung tách khỏi UI
    schema.js        # metadata bài tập + makeItem / makeUnit / validateItem
    a1.js a2.js      # A1: 7 unit · A2: 2 unit mẫu
    legacy.js        # bài cũ (lessons.js + step2.js) chuyển sang schema mới (B1 track)
    placement.js     # câu hỏi assessmentOnly cho kiểm tra đầu vào
    index.js         # tra cứu unit/item, chuyển đổi sang dạng bài cũ cho các màn hình nông trại
  components/learn/  # UI học: SessionSheet, ExerciseItem, Cards, PlacementTest, Onboarding, ProgressSheet, DailyReport, MiniChart
  lib/storage.js     # lưu localStorage + migrate v1 → v2 (có backup)
tests/engine.test.js # 23 unit test (vitest)
```

### 3.1 Metadata một bài tập (`content/schema.js`)

`id, skill, cefrLevel, difficulty (0–59), topic, unitId, learningObjective, canDoId, exerciseType, prompt, audio {lines, text}, transcript, keyPhrase, options, answer, optionTags, acceptedAnswers, accept (regex), acceptAll, samples, frame, checks, minWords, passage, questions, tiles, blankText, rubric, vocabulary, grammarTargets, tags, estimatedDuration, contentVersion, assessmentOnly, explanation`.

Thêm nội dung mới **không cần sửa UI**: thêm unit vào `content/*.js`. `validateAll()` có test bảo vệ.

### 3.2 Dạng bài V2.0 (10)

listen_choose, dictation, fill_blank, listen_repeat, quick_response, read_choose, build_sentence, complete_sentence, vocab_choose, grammar_choose. Thêm hai loại thẻ: học cụm từ (learn) và ôn thẻ SRS (card).

### 3.3 Dữ liệu người học (localStorage `farm-english-save-v1`, `version: 2`)

```
profile  { onboarded, startChoice, english {band, source: placement|self, date},
           skills {listening:{theta,n,indep,sessions,passedByBand,history}…}, canDo, placement, micConsent }
learn    { duration, mix {new,review,weak}, split, unitProgress {A1,A2,B1}, plan, adapt {offset, sessions}, itemStats, lastAdvance }
farm     { exp }
attempts [ {id, ts, date, itemId, unitId, skill, type, difficulty, mode, kind, score, correct, firstTry, tries, replays,
            rate, usedTranscript, usedTranslation, usedHint, segmented, slowed, input, independent, latencyMs, durationMs,
            audioSec, speakSec, tags, response, canDoId} ]   (tối đa 2500, tự cắt khi hết bộ nhớ)
srs      { cards {id: {state,S,D,due,reps,lapses,log…}} }
mistakes { tags {tag: {n, wrong, last, examples}} }
tests    [ {type: placement|checkpoint, date, score…} ]
reports  { date: dailyReport }  (giữ 30 ngày)
time     { listen, speak }
```

- Migration: dữ liệu v1 giữ nguyên (vàng, hạt, ruộng, Kho từ, streak, decor, cài đặt AI).
- Trước khi nâng cấp, app ghi một bản sao vào `farm-english-save-v1-backup-v1`.
- **Không có thao tác nào xóa dữ liệu người học**, trừ nút “Xóa dữ liệu & chơi lại” (có hộp xác nhận).

### 3.4 Quy tắc đánh giá

- **Độc lập** = trả lời lần 1, không transcript, không dịch, không gợi ý, không nghe chậm hay nghe từng câu, nghe lại tối đa 1 lần. Với Nói thì phải dùng giọng nói.
- Trọng số bằng chứng: độc lập 1, có trợ giúp 0.35, lặp lại câu ×0.5, bài đã gặp ≥2 lần ×0.4.
  - Tự chấm, hoặc gõ phím ở phần Nói, có trọng số 0.
- Hệ số K theo loại: placement 4, checkpoint 2.5, bài mới / khắc phục 1.2, ôn 0.6, luyện tự do 0.5.
- **Nhãn level bị giới hạn bằng chứng**:
  - Chỉ hiện band X khi có ≥2 lần đạt độc lập ở band đó.
  - Không vượt trần nội dung: luyện tập tới A2, đánh giá tới B1.
  - Dưới 3 bài thì hiện “Chưa đủ dữ liệu”.
- English Level tổng = trọng số L .35, S .35, R .15, W .15, giữ trong band hiện tại. Lên band chỉ qua bài thi lên band (V2.5).
- Can-do “đạt” khi có ≥2 lần độc lập đạt ≥80% ở ≥2 buổi khác nhau (chỉ tính checkpoint / placement).
- Adaptive:
  - Cần ≥3 buổi, mỗi buổi ≥4 bài.
  - Trung bình >85% thì tăng độ khó (+1); 65–85% giữ nguyên; <65% giảm (−1).
  - **Không bao giờ** đổi level chỉ từ một buổi.

### 3.5 Lộ trình hằng ngày

- Thời lượng: Nhanh 10′ / **Chuẩn 30′ (mặc định)** / Sâu 60′.
- Chia 30′: Nghe 10, Nói 11, Đọc 3, Viết 3, Từ & Ngữ pháp 3. Tự điều chỉnh ±1.5′ giữa Nghe và Nói theo điểm yếu.
- Pha trộn mặc định 50% mới / 30% ôn / 20% điểm yếu. Có thể đổi trong Cài đặt (50/30/20, 70/20/10, 30/50/20).
- Một chủ đề mỗi ngày, có mục tiêu giao tiếp cụ thể. Cuối buổi là **Checkpoint** gồm bài mới, không trợ giúp, nghe tối đa 2 lần.
- Hoàn thành Checkpoint thì mở chủ đề hôm sau (mỗi ngày tối đa 1 lần), ghi báo cáo ngày, rồi nhận thưởng Daily Quest.
- Công trình trên bản đồ dẫn vào đúng khối bài:
  - Giếng → Nghe; Bảng tin → Đọc; Nhật ký → Viết.
  - Còn bài thì hiện dấu “!”. Làm xong thì nơi đó trở thành chỗ luyện tự do không giới hạn.
- Phần thưởng:
  - Nghe: +1 nước (+1 nếu đúng).
  - Nói: +3 vàng. Đọc / Viết: +5 vàng.
  - Học cụm từ: +1 hạt. Thẻ / Từ / Ngữ pháp: +1 vàng.
  - +5 EXP mỗi bước, +20 EXP cho checkpoint.
  - Không có hình phạt nặng.

### 3.6 Quyền riêng tư & trung thực

- Nhận diện giọng nói dùng Web Speech API của trình duyệt. **App không ghi âm, không lưu audio**.
- Khi STT không có, phần Nói được ghi là “chưa đánh giá”.
- **Phát âm: luôn “Chưa đánh giá”** cho tới V2.2.
  - App không bao giờ suy điểm phát âm từ độ giống chữ hay số ngẫu nhiên.
  - Tỷ lệ khớp chữ được ghi rõ là “Tỷ lệ từ máy nhận ra – không phải điểm phát âm”.
  - Không trừ điểm vì giọng Việt.
- Phản hồi Nói / Viết bằng tiếng Việt theo khung: Bạn vừa nói / Cách nói đúng / Cách nói tự nhiên hơn / Giải thích. Mỗi lần sửa tối đa 3 lỗi.
- Không có “mock score”. Tiến bộ và báo cáo chỉ dùng dữ liệu thật, thiếu dữ liệu thì hiện “Chưa đủ dữ liệu”. Biểu đồ chỉ so sánh trong cùng band độ khó.

## 4. Trạng thái V2.0

### Đã xong

- Onboarding với 3 lựa chọn: Kiểm tra trình độ / Tôi mới bắt đầu / Học thử trước.
- Kiểm tra đầu vào thích ứng:
  - 6 phần: Nghe 6, Từ 3, Ngữ pháp 3, Đọc 2, Viết 3, Nói 3 (có thể bỏ qua nếu không có micro).
  - Kết quả gồm ước tính từng kỹ năng, độ tin cậy, điểm mạnh / yếu, mục tiêu và kế hoạch 7 ngày.
- Lộ trình hằng ngày có SessionSheet:
  - Tạm dừng / tiếp tục, giữ tiến độ khi tải lại trang.
  - Đổi thời lượng mà không mất bước đã làm.
- 10 dạng bài.
  - Bài nghe: lần đầu không hiện chữ; nghe chậm / từng câu sau 2 lần (bị đánh dấu là có trợ giúp).
  - Sau khi trả lời: transcript, tô cụm từ khóa, nghe lại từng câu, shadow nhanh.
- SRS dùng FSRS cho cụm từ. Có Sổ lỗi với 33 thẻ lỗi.
- Checkpoint cuối buổi, báo cáo ngày, màn hình Tiến bộ:
  - Level, kỹ năng, biểu đồ 7/30/90 ngày, tuần này so với tuần trước.
  - Sổ lỗi, can-do checklist, lịch sử bài kiểm tra.
- HUD có English Level / Farm Level. Thanh dưới có 6 nút, gồm 🎤 Nói AI.
- Nội dung:
  - A1: 7 ngày (17 bài + 4–5 câu checkpoint mỗi ngày).
  - A2: 2 unit mẫu (Gặp người mới, Sân bay).
  - B1: 7 bài cũ chuyển đổi. Placement: 39 câu.
- Migration v1 → v2 có backup. Chuẩn bị export đã loại bỏ API key (giữ từ bước 2).
- Build, typecheck (`tsc` checkJs cho engine / content / lib) và 23 unit test đều qua. Đã chạy e2e Playwright trên iPhone 13.

### Luyện nói với Rosie

- Bấm **Nói AI** trên thanh dưới, chọn tình huống và trình độ. Mỗi buổi có 5 lượt. Chạm micro, xem lại câu rồi gửi. Có thể nhập tay, nghe lại, dịch, xem gợi ý và luyện lại. Rosie góp ý về câu đã nhận diện, không chấm phát âm.
- **AI chung** cần tài khoản Vercel đã xác minh cho AI Gateway. Chạy `node scripts/check-conversation.mjs` trong môi trường có OIDC để kiểm tra 2 lượt với câu mẫu. Chế độ này gửi văn bản qua `POST /api/conversation` trên Vercel. Hàm dùng OIDC theo từng yêu cầu và mẫu JSON cố định. Chỉ dùng `nvidia/nemotron-3.5-lightning-free` trên AI Gateway. Không tự chuyển sang model tính phí. Nhà cung cấp có thể lưu nội dung để cải thiện AI.
- Giới hạn mỗi câu 400 ký tự và mỗi phản hồi 550 token. Mỗi instance giới hạn 15 yêu cầu/phút/IP và 120 yêu cầu/phút chung. Đây là giới hạn cục bộ, có thể đặt thêm hạn mức tập trung khi mở rộng.
- **AI cá nhân** dùng key đã cấu hình trong Cài đặt hoặc nhập riêng cho buổi luyện. Key nhập trong Nói AI chỉ ở bộ nhớ cho đến khi đóng. Trình duyệt gọi thẳng Gemini hoặc OpenAI.
- **Trên máy** chỉ hiện nếu trình duyệt đã có sẵn mô hình tương thích Prompt API. Mô hình này góp ý bằng tiếng Anh. **Theo mẫu** chạy trong trình duyệt, không gọi AI. Nhận diện giọng nói phụ thuộc thiết bị và có thể cần Internet.
- Hội thoại chỉ ở bộ nhớ trong buổi học. Dữ liệu lưu thêm `conversations[date]` đếm số lượt micro và nhập tay. Chỉ câu gửi nguyên văn từ micro được cộng thời gian nói, không cộng điểm CEFR. Không ghi log nội dung ở hàm API.
- `npm run dev` chạy giao diện, hỗ trợ chế độ mẫu và key cá nhân. Kiểm tra API bằng Vercel Preview hoặc `vercel dev` có OIDC. Chạy `npm test`, `npm run typecheck`, `npm run build` trước khi phát hành.

### Chưa làm (để các phiên bản sau)

- Hạn mức dùng chung giữa nhiều instance. Khóa AI cá nhân tùy chọn vẫn nằm ở localStorage và đã được loại khỏi file Export.
- Ghi âm và nghe lại bản ghi của chính mình, chấm phát âm thật (V2.2).
- Kiểm tra tuần / cuối level / lên band (V2.5). Vùng đất theo band (V2.6).
- Nội dung A2 đầy đủ và B1+ chuẩn hóa (V2.7). Sau 7 ngày A1, lộ trình quay vòng lại A1 (vòng 2, ưu tiên ôn và điểm yếu); muốn sang A2 thì làm lại kiểm tra đầu vào (bài thi lên band ở V2.5).
- Một số dạng bài nghe còn thiếu: sequencing, true/false, note-taking, gist bài dài, nhiều giọng (V2.1).
- Đồng bộ đa thiết bị / tài khoản (cần backend).

### Cần cấu hình

| Dịch vụ | Khi nào | Ghi chú |
|---|---|---|
| Hội thoại AI | Nói AI | Vercel Functions và OIDC của dự án, không cần key cá nhân |
| Dịch vụ chấm phát âm | V2.2 | Azure Speech Pronunciation Assessment hoặc tương đương; cần xin phép trước khi gửi audio |
| TTS chất lượng cao / audio thu sẵn | V2.1 | Hiện dùng TTS của trình duyệt |

## 5. Quy trình phát triển

- `main` tự deploy production (Vercel). Mỗi phiên bản làm trên nhánh riêng, Vercel tạo preview. **Chỉ merge khi chủ dự án đồng ý.**
- Trước khi merge, phải qua `npm run build`, `npm run typecheck` và `npm test`.
- Mọi thay đổi dữ liệu lưu phải đi qua `migrate()` và không được làm mất dữ liệu cũ.
