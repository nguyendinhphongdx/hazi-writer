# Architecture Plan - Supabase + Prisma

Ngày cập nhật: 2026-04-14
Trạng thái: Draft v1
Mục tiêu: Thiết kế hợp lý cho FE và BE để triển khai nền tảng khóa học Hanzi.

## 1. Quyết định công nghệ

1. Auth và storage: Supabase.
2. Database: Supabase Postgres.
3. ORM: Prisma.
4. UI: shadcn/ui + Tailwind.
5. Runtime API: Next.js App Router route handlers.

Lý do:
1. Supabase giúp đi nhanh phần auth, session, storage audio.
2. Prisma giúp type-safe query, migration và maintainability tốt.

## 2. Kiến trúc tổng thể

1. FE gọi API nội bộ qua route handlers trong app/api.
2. Route handlers đóng vai trò controller.
3. Service layer xử lý nghiệp vụ.
4. Repository layer thao tác Prisma.
5. Supabase dùng cho xác thực người dùng và lưu file media.

Luồng request:
1. Client request.
2. Middleware kiểm tra session và role từ Supabase.
3. Controller validate input.
4. Service xử lý logic.
5. Repository query DB.
6. Controller trả response chuẩn.

## 3. Cấu trúc thư mục đề xuất

## 3.1 Frontend

1. app/(learner)/dashboard
2. app/(learner)/courses/[slug]
3. app/(learner)/lessons/[lessonId]
4. app/(admin)/admin/courses
5. app/(admin)/admin/courses/[courseId]
6. app/(admin)/admin/lessons/[lessonId]/builder

1. features/auth
2. features/course
3. features/module
4. features/lesson
5. features/quiz
6. features/progress
7. features/review

Mỗi feature gồm:
1. services
2. hooks
3. components
4. schemas
5. types

## 3.2 Backend

1. app/api/v1/auth
2. app/api/v1/admin/courses
3. app/api/v1/admin/modules
4. app/api/v1/admin/lessons
5. app/api/v1/admin/versions
6. app/api/v1/learn/courses
7. app/api/v1/learn/lessons
8. app/api/v1/learn/quizzes
9. app/api/v1/learn/progress

Core layers:
1. server/controllers
2. server/services
3. server/repositories
4. server/policies
5. server/validators
6. server/mappers
7. server/errors

Shared:
1. lib/prisma.ts
2. lib/supabase/server.ts
3. lib/supabase/client.ts
4. lib/api-response.ts

## 4. Thiết kế Frontend theo feature

## 4.1 Auth feature

Service:
1. auth.service.ts
2. signIn, signOut, getSession, refreshSession.

Hooks:
1. useSession.
2. useRoleGuard.

Components:
1. AuthGate.
2. RoleBadge.

## 4.2 Course feature

Service:
1. course.service.ts
2. getCourses, getCourseDetail, createCourse, updateCourse.

Hooks:
1. useCourses.
2. useCourseDetail.
3. useCreateCourse.

Components:
1. CourseCard.
2. CourseTable.
3. CourseForm.

shadcn nên dùng:
1. card
2. table
3. form
4. input
5. select
6. badge
7. dialog
8. sheet

## 4.3 Lesson Builder feature

Service:
1. lesson-builder.service.ts
2. getLessonVersion, saveBlockDraft, reorderBlocks, submitReview, publishVersion.

Hooks:
1. useLessonBuilder.
2. useAutosave.
3. useBlockDnD.

Components:
1. BlockLibraryPanel.
2. BuilderCanvas.
3. BlockSettingsPanel.
4. VocabularyBlockEditor.
5. SentenceBlockEditor.
6. QuizBlockEditor.
7. PracticeBlockEditor.

shadcn nên dùng:
1. tabs
2. accordion
3. sortable list với dnd-kit
4. popover
5. command
6. toast

## 4.4 Quiz feature

Service:
1. quiz.service.ts
2. startQuizAttempt, answerQuestion, submitQuiz.

Hooks:
1. useQuizRuntime.
2. useQuizTimer.
3. useQuestionNavigation.

Components:
1. QuizQuestionCard.
2. QuizOptionList.
3. QuizProgressBar.
4. QuizResultSummary.

## 4.5 Progress feature

Service:
1. progress.service.ts
2. getDashboardProgress, getWeakItems, getSkillScores.

Hooks:
1. useProgressOverview.
2. useWeakQueue.

Components:
1. ProgressRadar.
2. SkillScoreCards.
3. WeakItemList.

## 4.6 FE coding conventions

1. Tách rõ presentational components và container hooks.
2. Service chỉ xử lý HTTP call, không chứa business logic nặng.
3. Validation form bằng zod resolver.
4. Tất cả mutation có optimistic UI cẩn trọng và rollback.
5. Chuẩn hóa error state với một format duy nhất.

## 5. Thiết kế Backend theo controller/service/endpoint

## 5.1 Nguyên tắc

1. Controller mỏng, không xử lý nghiệp vụ sâu.
2. Service chứa nghiệp vụ và transaction.
3. Repository chỉ query DB bằng Prisma.
4. Policies kiểm tra quyền theo role và ownership.

## 5.2 API endpoint đề xuất

### Admin - Course
1. POST /api/v1/admin/courses
2. GET /api/v1/admin/courses
3. GET /api/v1/admin/courses/:id
4. PATCH /api/v1/admin/courses/:id
5. POST /api/v1/admin/courses/:id/archive

### Admin - Module
1. POST /api/v1/admin/courses/:courseId/modules
2. PATCH /api/v1/admin/modules/:id
3. POST /api/v1/admin/modules/reorder

### Admin - Lesson
1. POST /api/v1/admin/modules/:moduleId/lessons
2. PATCH /api/v1/admin/lessons/:id
3. POST /api/v1/admin/lessons/reorder

### Admin - Lesson Version và Builder
1. POST /api/v1/admin/lessons/:lessonId/versions
2. GET /api/v1/admin/versions/:id
3. PATCH /api/v1/admin/versions/:id/blocks/:blockId
4. POST /api/v1/admin/versions/:id/blocks/reorder
5. POST /api/v1/admin/versions/:id/submit-review
6. POST /api/v1/admin/versions/:id/approve
7. POST /api/v1/admin/versions/:id/request-changes
8. POST /api/v1/admin/versions/:id/publish

### Learner
1. GET /api/v1/learn/courses
2. GET /api/v1/learn/courses/:slug
3. POST /api/v1/learn/lessons/:lessonId/start
4. POST /api/v1/learn/quizzes/:quizId/start
5. POST /api/v1/learn/quiz-attempts/:attemptId/answer
6. POST /api/v1/learn/quiz-attempts/:attemptId/submit
7. GET /api/v1/learn/progress

## 5.3 Controller skeleton

Mẫu controller:
1. Parse và validate input bằng zod.
2. Lấy user từ session Supabase.
3. Check policy theo role.
4. Gọi service.
5. Trả response chuẩn: data, error, meta.

## 5.4 Service responsibilities

CourseService:
1. createCourse
2. updateCourse
3. listCourses
4. archiveCourse

LessonBuilderService:
1. createVersion
2. upsertBlock
3. reorderBlocks
4. submitReview
5. approveVersion
6. publishVersion với transaction

LearningService:
1. startLessonAttempt
2. startQuizAttempt
3. answerQuestion
4. submitQuizAttempt
5. computeSkillScores

## 5.5 Repository responsibilities

1. CourseRepository
2. LessonRepository
3. VersionRepository
4. QuizRepository
5. AttemptRepository
6. ProgressRepository

Nguyên tắc repository:
1. Không chứa business rule.
2. Query tối ưu theo index.
3. Trả DTO ổn định cho service.

## 6. Supabase integration design

1. Auth bằng Supabase Auth.
2. Media audio và hình lưu Supabase Storage.
3. Row level security có thể bật dần cho bảng học viên sau MVP.

Session và role:
1. Session lấy từ Supabase server client trong route handlers.
2. Role map từ bảng nội bộ UserRole để policy rõ ràng.

## 7. Prisma integration design

1. Dùng một prisma client singleton.
2. Mọi transaction nghiệp vụ publish dùng prisma.$transaction.
3. Migrations tách theo phase như DB-SCHEMA-DRAFT.
4. Seed script tạo user role và sample course.

## 8. Chuẩn response và error

Success:
1. success true
2. data
3. meta nullable

Error:
1. success false
2. error.code
3. error.message
4. error.details nullable

Mã lỗi gợi ý:
1. UNAUTHORIZED
2. FORBIDDEN
3. VALIDATION_ERROR
4. NOT_FOUND
5. CONFLICT
6. INTERNAL_ERROR

## 9. Kế hoạch triển khai theo module

### Sprint A - Foundation
1. Supabase auth + role guard.
2. Prisma setup + migration 1.
3. Base API response + error handling.

### Sprint B - Admin course/module/lesson
1. API admin cho course/module/lesson.
2. FE màn course list/detail.
3. Reorder module/lesson.

### Sprint C - Lesson Builder
1. Version + content blocks.
2. Builder UI 3 cột.
3. Review workflow.

### Sprint D - Learner and quiz
1. Lesson player flow.
2. Quiz runtime và scoring.
3. Progress dashboard.

## 10. Definition of Done

1. FE tách theo feature với service, hooks, components rõ ràng.
2. BE có đủ controller, service, repository cho luồng chính.
3. Role-based access hoạt động đúng trên toàn bộ admin APIs.
4. Publish workflow chạy transaction an toàn.
5. Dashboard học viên hiển thị tiến độ theo dữ liệu thật.
