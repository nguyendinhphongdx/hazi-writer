# UX Flow Plan - Nền tảng khóa học Hanzi

Ngày cập nhật: 2026-04-14
Trạng thái: Draft v1
Mục tiêu: Chuẩn hóa luồng Admin và Học viên trước khi code UI production.

## 1. Nguyên tắc trải nghiệm

1. Một màn hình chỉ có một nhiệm vụ chính.
2. Giảm thao tác thừa bằng preset và template.
3. Mọi luồng quan trọng đều có trạng thái rõ ràng: loading, empty, success, error.
4. Mobile-first cho Lesson Player và Quiz.
5. Admin có autosave và version history để tránh mất dữ liệu.

## 2. Persona và mục tiêu

### 2.1 Admin nội dung
- Mục tiêu: Tạo khóa học nhanh, đúng chất lượng, có thể preview trước khi publish.
- Nỗi đau: Tạo lesson thủ công lâu, khó kiểm soát consistency.

### 2.2 Reviewer
- Mục tiêu: Duyệt chất lượng nội dung, phát hiện lỗi nghĩa, pinyin, quiz logic.

### 2.3 Học viên
- Mục tiêu: Học theo lộ trình ngắn gọn, thấy tiến bộ rõ ràng theo kỹ năng.

## 3. Luồng tổng quan

### 3.1 Admin flow
1. Đăng nhập -> Admin Dashboard.
2. Tạo Course -> thêm metadata.
3. Tạo Module -> sắp xếp thứ tự.
4. Tạo Lesson bằng block builder.
5. Preview lesson theo góc nhìn học viên.
6. Submit review.
7. Reviewer duyệt hoặc trả về chỉnh sửa.
8. Publish.
9. Theo dõi analytics lesson sau publish.

### 3.2 Học viên flow
1. Onboarding chọn mục tiêu và level.
2. Vào Dashboard học tập hôm nay.
3. Mở lesson: Learn -> Practice -> Quiz -> Recap.
4. Xem kết quả, bài sai, gợi ý ôn.
5. Mở lesson tiếp theo nếu đạt điều kiện.

## 4. Screen map chi tiết

## 4.1 Admin

### A1. Admin Dashboard
Mục tiêu màn hình: theo dõi sức khỏe nội dung.

Thành phần chính:
1. KPI cards: số course active, completion rate, accuracy trung bình.
2. Review queue: danh sách lesson chờ duyệt.
3. Top lesson có drop-off cao.

CTA chính:
1. Tạo course mới.
2. Mở review queue.

### A2. Course List
Mục tiêu màn hình: quản lý vòng đời khóa học.

Thành phần chính:
1. Bảng course với filter theo trạng thái.
2. Search theo tên, level, tag.
3. Hành động nhanh: sửa, clone, archive.

### A3. Course Detail
Mục tiêu màn hình: quản lý module và cấu trúc khóa.

Thành phần chính:
1. Header course metadata.
2. Module timeline có kéo thả thứ tự.
3. Nút tạo module và lesson.

### A4. Lesson Builder
Mục tiêu màn hình: biên soạn lesson bằng block.

Bố cục 3 cột:
1. Cột trái: thư viện block.
2. Cột giữa: canvas lesson.
3. Cột phải: block settings.

Block MVP:
1. Vocabulary block.
2. Sentence block.
3. Quiz block.
4. Practice block.

Hành vi UX quan trọng:
1. Autosave mỗi 5-10 giây và khi blur.
2. Validation inline theo block.
3. Duplicate block để soạn nhanh.
4. Keyboard shortcut: lưu, thêm block, publish draft.

### A5. Lesson Preview
Mục tiêu màn hình: xem như học viên trước khi duyệt/publish.

Yêu cầu:
1. Chạy đúng flow lesson player.
2. Cho phép test quiz thực tế.
3. Hiển thị cảnh báo nếu block thiếu dữ liệu bắt buộc.

### A6. Review Queue
Mục tiêu màn hình: reviewer xử lý lesson chờ duyệt.

Yêu cầu:
1. So sánh phiên bản hiện tại với phiên bản trước.
2. Comment theo block.
3. Hành động approve hoặc request changes.

## 4.2 Học viên

### S1. Learner Dashboard
Mục tiêu màn hình: định hướng học trong ngày.

Thành phần chính:
1. Today plan: lesson nên học hôm nay.
2. Progress by skill: reading, listening, writing, speaking.
3. Weak words queue.

### S2. Lesson Player
Mục tiêu màn hình: học trọn lesson trong một flow liền mạch.

Flow bước:
1. Learn.
2. Practice.
3. Quiz.
4. Recap.

UI bắt buộc:
1. Progress stepper trên cùng.
2. Nút Tiếp tục cố định ở cuối màn hình mobile.
3. Không cho nhảy bước nếu chưa hoàn thành điều kiện tối thiểu.

### S3. Quiz Runtime
Mục tiêu màn hình: làm bài nhanh, phản hồi rõ.

Yêu cầu:
1. Mỗi câu chỉ một quyết định rõ ràng.
2. Phản hồi đúng/sai tức thì.
3. Giải thích ngắn sau khi trả lời.
4. Cờ đánh dấu câu muốn xem lại.

### S4. Lesson Recap
Mục tiêu màn hình: kết luận bài học và kế hoạch ôn.

Nội dung:
1. Điểm theo kỹ năng.
2. Từ và câu sai cần ôn.
3. Gợi ý lesson kế tiếp hoặc bài ôn.

### S5. Progress Page
Mục tiêu màn hình: tạo động lực học dài hạn.

Thành phần:
1. Streak.
2. Completion theo tuần.
3. Radar kỹ năng.
4. Mục tiêu tuần tới.

## 5. Microcopy và tone nội dung

1. Song ngữ Việt - Anh ở nhãn quan trọng.
2. Feedback ngắn, tích cực, hành động được.
3. Tránh thông điệp mơ hồ kiểu có lỗi xảy ra.

Ví dụ:
1. Sai: Có lỗi xảy ra.
2. Đúng: Không thể lưu lesson. Vui lòng kiểm tra kết nối và thử lại.

## 6. Trạng thái UI bắt buộc cho từng màn hình

Mỗi màn hình cần đủ 5 trạng thái:
1. Default.
2. Loading.
3. Empty.
4. Error.
5. Success.

Checklist nghiệm thu UX:
1. Có skeleton hoặc placeholder hợp lý khi loading.
2. Empty state có CTA rõ ràng.
3. Error state có hướng xử lý cụ thể.
4. Không có dead-end screen.

## 7. Accessibility baseline

1. Tất cả thao tác chính dùng được bằng bàn phím.
2. Focus ring rõ ràng.
3. Contrast đạt tối thiểu WCAG AA.
4. Label chuẩn cho input và button.
5. Hỗ trợ screen reader cho quiz feedback.

## 8. Metrics gắn với UX flow

### Admin metrics
1. Thời gian trung bình tạo 1 lesson.
2. Tỷ lệ lesson bị trả review.
3. Tỷ lệ publish thành công ngay lần đầu.

### Learner metrics
1. Lesson completion rate.
2. Drop-off ở step nào trong Lesson Player.
3. Quiz accuracy theo loại câu hỏi.
4. Retry count.

## 9. Kế hoạch triển khai UX theo sprint

### Sprint UX-1
1. Chốt IA và screen map.
2. Wireframe low-fi toàn bộ A1-A6, S1-S5.
3. Kiểm thử nhanh 5 người dùng nội bộ.

### Sprint UX-2
1. Hi-fi prototype cho Lesson Builder và Lesson Player.
2. Chốt design tokens.
3. Chốt component contract với frontend.

### Sprint UX-3
1. QA accessibility trên prototype.
2. Chuẩn bị handoff cho dev.

## 10. Definition of Ready cho frontend implementation

1. Screen map đã khóa phiên bản.
2. Mọi màn hình có luồng success và error.
3. Có mô tả interaction quan trọng.
4. Có bộ text tiếng Việt có dấu chuẩn.
5. Có tiêu chí nghiệm thu rõ ràng theo màn hình.
