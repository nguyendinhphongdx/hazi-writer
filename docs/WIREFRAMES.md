# Wireframes Draft - Admin và Learner

Ngày cập nhật: 2026-04-14
Trạng thái: Draft v1
Phạm vi: Wireframe mức low-fi để triển khai UI sprint tiếp theo.

## 1. Admin Dashboard

Mục tiêu:
1. Theo dõi sức khỏe nội dung.
2. Truy cập nhanh luồng tạo course và review.

Bố cục:
1. Top bar: logo, user menu, quick actions.
2. KPI row: Active Courses, Review Queue, Completion Rate, Accuracy.
3. Content row trái: danh sách lesson chờ duyệt.
4. Content row phải: top lesson drop-off cao.

## 2. Admin Course List

Mục tiêu:
1. Quản lý khóa học và lọc theo trạng thái.

Bố cục:
1. Header: tiêu đề, nút tạo course.
2. Filter bar: search, level, status.
3. Table: title, level, status, updatedAt, actions.

## 3. Admin Course Detail

Mục tiêu:
1. Quản lý module và lesson trong course.

Bố cục:
1. Header course metadata.
2. Tabs: Modules, Analytics, Settings.
3. Module timeline có drag-and-drop.
4. Nút thêm module và lesson.

## 4. Lesson Builder (3 cột)

Mục tiêu:
1. Soạn lesson nhanh bằng block.

Bố cục:
1. Cột trái: Block Library.
2. Cột giữa: Builder Canvas.
3. Cột phải: Block Settings.

Tương tác bắt buộc:
1. Autosave.
2. Validate inline.
3. Reorder block.
4. Preview mode.

## 5. Lesson Preview

Mục tiêu:
1. Xem lesson theo trải nghiệm học viên.

Bố cục:
1. Stepper: Learn -> Practice -> Quiz -> Recap.
2. Main content theo step.
3. Footer với nút Back, Continue.

## 6. Learner Dashboard

Mục tiêu:
1. Điều hướng học trong ngày.

Bố cục:
1. Greeting + today streak.
2. Cards: tiếp tục bài đang học, bài đề xuất.
3. Progress panel theo kỹ năng.
4. Weak words queue.

## 7. Lesson Player

Mục tiêu:
1. Học trọn vẹn một lesson trong flow liền mạch.

Bố cục:
1. Top stepper.
2. Content area theo step.
3. Sticky CTA ở mobile.

## 8. Quiz Runtime

Mục tiêu:
1. Làm quiz nhanh, rõ ràng.

Bố cục:
1. Header: progress + timer.
2. Card câu hỏi.
3. Danh sách lựa chọn.
4. Nút kiểm tra đáp án.

## 9. Recap Screen

Mục tiêu:
1. Tóm tắt kết quả và gợi ý ôn tập.

Bố cục:
1. Điểm tổng và điểm theo kỹ năng.
2. Danh sách câu sai.
3. Gợi ý bài tiếp theo.

## 10. Ghi chú handoff thiết kế

1. Ưu tiên mobile-first cho Learner flow.
2. Dùng component shadcn đã có trong dự án.
3. Tách rõ empty/loading/error states cho từng màn.