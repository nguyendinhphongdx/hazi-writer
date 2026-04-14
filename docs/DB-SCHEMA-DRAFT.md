# DB Schema Draft - Admin Course Platform

Ngày cập nhật: 2026-04-14
Trạng thái: Draft v1
Phạm vi: Mô hình dữ liệu cho Course, Lesson Builder, Quiz, Progress, Analytics.

## 1. Mục tiêu schema

1. Hỗ trợ authoring linh hoạt theo block.
2. Hỗ trợ publish workflow và versioning.
3. Theo dõi học tập theo user, lesson, kỹ năng.
4. Tối ưu query cho dashboard và analytics cơ bản.

## 2. Đề xuất stack dữ liệu

1. Database: PostgreSQL.
2. ORM: Prisma.
3. Migration: Prisma migrate.
4. JSONB dùng cho cấu hình block khi cần linh hoạt.

## 3. Thực thể và quan hệ chính

1. User
2. Role
3. Course
4. Module
5. Lesson
6. LessonVersion
7. ContentBlock
8. VocabularyItem
9. SentenceItem
10. Quiz
11. QuizQuestion
12. QuizOption
13. Enrollment
14. LessonAttempt
15. QuizAttempt
16. QuizAnswer
17. UserProgress
18. EventLog

Quan hệ tổng quát:
1. Course có nhiều Module.
2. Module có nhiều Lesson.
3. Lesson có nhiều LessonVersion.
4. LessonVersion có nhiều ContentBlock.
5. Quiz thuộc LessonVersion hoặc ContentBlock.
6. User học qua Enrollment và tạo Attempt.

## 4. Bảng đề xuất chi tiết

### 4.1 User
Các cột:
1. id UUID PK
2. email unique not null
3. display_name
4. status enum: active, suspended
5. created_at
6. updated_at

### 4.2 Role và UserRole
Role:
1. id UUID PK
2. code unique: super_admin, content_admin, reviewer, learner
3. name

UserRole:
1. user_id FK -> User
2. role_id FK -> Role
3. assigned_at

Ràng buộc:
1. unique(user_id, role_id)

### 4.3 Course
Các cột:
1. id UUID PK
2. slug unique
3. title
4. description
5. level enum: beginner, intermediate, advanced
6. language_pair: vi-zh, en-zh
7. status enum: draft, review, published, archived
8. cover_image_url
9. estimated_minutes
10. created_by FK -> User
11. published_at nullable
12. created_at
13. updated_at

Index:
1. index(status)
2. index(level)
3. index(created_by)

### 4.4 Module
Các cột:
1. id UUID PK
2. course_id FK -> Course
3. title
4. description
5. order_no int
6. status enum: draft, published
7. created_at
8. updated_at

Ràng buộc:
1. unique(course_id, order_no)

### 4.5 Lesson
Các cột:
1. id UUID PK
2. module_id FK -> Module
3. title
4. objective
5. order_no int
6. status enum: draft, review, published, archived
7. passing_score int default 70
8. min_completion_percent int default 80
9. created_by FK -> User
10. published_version_id nullable FK -> LessonVersion
11. created_at
12. updated_at

Ràng buộc:
1. unique(module_id, order_no)

### 4.6 LessonVersion
Các cột:
1. id UUID PK
2. lesson_id FK -> Lesson
3. version_no int
4. status enum: draft, in_review, approved, rejected, published
5. change_note text
6. created_by FK -> User
7. reviewed_by nullable FK -> User
8. reviewed_at nullable
9. published_at nullable
10. created_at

Ràng buộc:
1. unique(lesson_id, version_no)

### 4.7 ContentBlock
Các cột:
1. id UUID PK
2. lesson_version_id FK -> LessonVersion
3. block_type enum: vocabulary, sentence, quiz, practice
4. title
5. order_no int
6. is_required boolean default true
7. settings_json JSONB
8. created_at
9. updated_at

Ràng buộc:
1. unique(lesson_version_id, order_no)

### 4.8 VocabularyItem
Các cột:
1. id UUID PK
2. content_block_id FK -> ContentBlock
3. hanzi
4. pinyin
5. meaning_vi
6. meaning_en
7. part_of_speech
8. example_sentence
9. example_pinyin
10. example_meaning_vi
11. audio_url
12. difficulty enum: beginner, intermediate, advanced
13. tags text[]
14. order_no int

### 4.9 SentenceItem
Các cột:
1. id UUID PK
2. content_block_id FK -> ContentBlock
3. hanzi_sentence
4. pinyin_sentence
5. meaning_vi
6. meaning_en
7. grammar_note
8. audio_url
9. order_no int

### 4.10 Quiz
Các cột:
1. id UUID PK
2. content_block_id FK -> ContentBlock
3. title
4. description
5. quiz_type enum: mixed, vocab, sentence, listening
6. passing_score int default 70
7. time_limit_seconds nullable
8. randomize_questions boolean default false
9. randomize_options boolean default true

### 4.11 QuizQuestion
Các cột:
1. id UUID PK
2. quiz_id FK -> Quiz
3. question_type enum: mcq_meaning, choose_pinyin, fill_blank, reorder_sentence
4. prompt_text
5. prompt_audio_url nullable
6. hint_text nullable
7. explanation_text nullable
8. correct_answer_json JSONB
9. difficulty enum
10. points int default 1
11. order_no int

Ràng buộc:
1. unique(quiz_id, order_no)

### 4.12 QuizOption
Các cột:
1. id UUID PK
2. question_id FK -> QuizQuestion
3. option_text
4. option_audio_url nullable
5. is_correct boolean
6. order_no int

### 4.13 Enrollment
Các cột:
1. id UUID PK
2. user_id FK -> User
3. course_id FK -> Course
4. status enum: active, completed, dropped
5. enrolled_at
6. completed_at nullable

Ràng buộc:
1. unique(user_id, course_id)

### 4.14 LessonAttempt
Các cột:
1. id UUID PK
2. user_id FK -> User
3. lesson_id FK -> Lesson
4. lesson_version_id FK -> LessonVersion
5. started_at
6. completed_at nullable
7. completion_percent int default 0
8. total_score int default 0
9. pass_status enum: passed, failed, in_progress
10. time_spent_seconds int default 0

Index:
1. index(user_id, lesson_id)
2. index(lesson_id, completed_at)

### 4.15 QuizAttempt
Các cột:
1. id UUID PK
2. lesson_attempt_id FK -> LessonAttempt
3. quiz_id FK -> Quiz
4. started_at
5. submitted_at nullable
6. score int default 0
7. max_score int default 0
8. accuracy_percent int default 0

### 4.16 QuizAnswer
Các cột:
1. id UUID PK
2. quiz_attempt_id FK -> QuizAttempt
3. question_id FK -> QuizQuestion
4. selected_answer_json JSONB
5. is_correct boolean
6. earned_points int default 0
7. answered_at

### 4.17 UserProgress
Các cột:
1. id UUID PK
2. user_id FK -> User
3. course_id FK -> Course
4. current_module_id nullable FK -> Module
5. current_lesson_id nullable FK -> Lesson
6. completion_percent int default 0
7. reading_score int default 0
8. listening_score int default 0
9. writing_score int default 0
10. speaking_score int default 0
11. streak_days int default 0
12. updated_at

Ràng buộc:
1. unique(user_id, course_id)

### 4.18 EventLog
Các cột:
1. id UUID PK
2. user_id nullable FK -> User
3. event_type
4. entity_type
5. entity_id
6. payload_json JSONB
7. created_at

Index:
1. index(event_type, created_at)
2. index(user_id, created_at)

## 5. Enum đề xuất

1. CourseStatus: draft, review, published, archived
2. LessonStatus: draft, review, published, archived
3. VersionStatus: draft, in_review, approved, rejected, published
4. BlockType: vocabulary, sentence, quiz, practice
5. QuestionType: mcq_meaning, choose_pinyin, fill_blank, reorder_sentence
6. AttemptStatus: passed, failed, in_progress

## 6. Quy tắc nghiệp vụ cốt lõi

1. Chỉ lesson version đã approved mới được publish.
2. Lesson published luôn trỏ đến đúng published_version_id.
3. Học viên chỉ làm quiz theo version đã publish tại thời điểm bắt đầu lesson.
4. Khi republish version mới, attempt cũ vẫn giữ tham chiếu version cũ.
5. Module và Lesson phải có order_no liên tục trong cùng parent.

## 7. API boundary gợi ý

### Admin APIs
1. POST /admin/courses
2. GET /admin/courses
3. POST /admin/modules
4. POST /admin/lessons
5. POST /admin/lessons/:id/versions
6. POST /admin/versions/:id/submit-review
7. POST /admin/versions/:id/approve
8. POST /admin/versions/:id/publish

### Learner APIs
1. GET /learn/courses
2. GET /learn/courses/:slug
3. POST /learn/lessons/:id/start
4. POST /learn/quiz-attempts/:id/answer
5. POST /learn/quiz-attempts/:id/submit
6. GET /learn/progress

## 8. Migration plan từng bước

### Migration 1 - Core auth và course skeleton
1. User, Role, UserRole, Course, Module, Lesson.

### Migration 2 - Version và block authoring
1. LessonVersion, ContentBlock, VocabularyItem, SentenceItem.

### Migration 3 - Quiz engine
1. Quiz, QuizQuestion, QuizOption.

### Migration 4 - Learning attempts và progress
1. Enrollment, LessonAttempt, QuizAttempt, QuizAnswer, UserProgress.

### Migration 5 - Analytics
1. EventLog và index tối ưu truy vấn.

## 9. Dữ liệu mẫu để seed

1. 1 super admin, 1 content admin, 1 reviewer, 2 learner.
2. 1 course beginner gồm 2 module.
3. Mỗi module 2 lesson.
4. Mỗi lesson có đủ 4 block types.
5. Mỗi quiz có tối thiểu 8 câu hỏi mixed.

## 10. Rủi ro kỹ thuật và hướng xử lý

1. Rủi ro schema quá linh hoạt khó validate.
Giải pháp: block settings có JSON schema theo block_type.

2. Rủi ro query dashboard nặng.
Giải pháp: index đúng cột và thêm materialized view sau MVP.

3. Rủi ro đồng bộ version khi publish.
Giải pháp: transaction bắt buộc khi cập nhật published_version_id.

## 11. Definition of Done cho schema

1. ERD được team chốt.
2. Migration chạy sạch ở local và staging.
3. Seed data dựng được demo end-to-end.
4. API contract khớp với schema.
5. Có test cho rule publish version và attempt version pinning.
