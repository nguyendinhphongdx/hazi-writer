# Hanzi Writer - Execution Plan

Last updated: 2026-04-17
Owner: Product + Dev
Project phase: MVP Complete - Polishing

## 1) Goal
Build an admin-driven Chinese learning platform on top of current Hanzi app:
- Admin can create courses, lessons, vocabulary, sentence practice, and quizzes.
- Learners can study in structured flows and track progress.
- System supports analytics and iterative content improvement.

## 2) Architecture

### Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, Tailwind CSS, Radix UI (shadcn/ui) |
| Backend | Next.js API Routes, Prisma ORM 6.6 + PostgreSQL |
| AI | Vercel AI SDK + Google Gemini 2.0 Flash |
| Auth | Supabase Auth (Google OAuth SSR) |
| Hosting | Vercel |
| Testing | Vitest + Testing Library (74 tests) |

### Database Models (12)
User, Role, UserRole, Course, Module, Lesson, LessonBlock, QuizQuestion, QuizOption, Enrollment, LessonAttempt, LessonProgress

### API Endpoints (34 total)
- Admin: 27 endpoints (CRUD for Course, Module, Lesson, Block, Quiz)
- Learner: 7 endpoints (browse, enroll, progress, quiz submit)

### Code Architecture
```
Controller → Service → Repository → Prisma
     ↑            ↑
  Zod Schema   Business Logic (status transitions, validation)
```

## 3) Completed Features

### Phase 0 - Stabilize existing app ✅
- [x] Fix duplicate request on Enter in learner form
- [x] Fix incorrect pinyin mapping in multi-character view
- [x] Add API input validation and max length
- [x] Add rate limiting for generate endpoint
- [x] Input sanitization for AI prompt

### Phase 1 - Product and UX foundation ✅
- [x] Define admin and learner route map
- [x] Design UI for admin builder and learner player

### Phase 2 - Data and platform foundation ✅
- [x] Full DB schema (12 models) with Prisma
- [x] Auth with Supabase (Google OAuth)
- [x] Role model (super_admin, content_admin, reviewer, learner)
- [x] Auth provider + protected routes
- [x] Login page + OAuth callback
- [x] User menu component (avatar, logout)
- [x] Middleware auth guard for admin + protected learner routes

### Phase 3 - Admin content system ✅
- [x] Admin layout with sidebar navigation
- [x] Admin dashboard with stats
- [x] Course list page (search, filter by status/level, pagination)
- [x] Course detail page (edit, module/lesson tree)
- [x] Course create/update/delete with slug generation
- [x] Module CRUD with auto-ordering and reorder
- [x] Lesson CRUD with auto-ordering
- [x] Lesson builder with block editor
- [x] Block types: vocabulary, sentence, explanation, quiz
- [x] Block content editor (form UI, not raw JSON)
- [x] Quiz question builder (multiple choice with options)
- [x] Publish workflow: Draft → Review → Published → Archived
- [x] Status transition validation (can't publish empty course, etc.)
- [x] Blocks reorder API

### Phase 4 - Learner experience ✅
- [x] Learn layout with top navigation
- [x] Course browsing page (published courses, card grid)
- [x] Course detail page (enrollment, module/lesson tree, progress bar)
- [x] Enrollment system
- [x] Lesson player: Learn → Quiz → Recap flow
- [x] Vocabulary blocks with HanziWriter stroke animation
- [x] Sentence and explanation block rendering
- [x] Quiz engine with multiple choice
- [x] Auto-grading with score calculation
- [x] Pass/fail logic with configurable passing score
- [x] Progress tracking (resume position, best score, attempt count)
- [x] My Learning dashboard (enrolled courses)
- [x] Character card with click-to-animate + text-to-speech

### Phase 5 - Quality & Security ✅
- [x] Vitest setup with 74 unit tests
- [x] Schema validation tests (24 tests)
- [x] Utility tests (slugify, pagination, HttpError)
- [x] API response helper tests
- [x] Request parsing tests
- [x] Error handler tests
- [x] Role policy tests
- [x] Security tests (sanitization, rate limiting)
- [x] Toast notifications (replaced all alert() calls)
- [x] Rate limiter with LRU cleanup and configurable limits
- [x] AI prompt input sanitization
- [x] Seed script (roles + sample course with vocabulary + quiz)

### Phase 6 - Polish (In Progress)
- [x] PLAN.md updated
- [ ] Loading skeletons for admin and learn pages
- [ ] Responsive improvements for mobile
- [ ] Analytics dashboard for admin

## 4) Remaining Work

### Polish (Current Sprint)
- Loading skeleton components for all pages
- Mobile-first responsive pass on lesson builder + lesson player
- Admin analytics dashboard (enrollment stats, quiz performance, lesson completion)

### Future Backlog
- Drag-drop reorder UI for blocks (API exists)
- Navigation links from main page to /learn and /admin
- Error boundaries for React pages
- CI/CD pipeline (GitHub Actions)
- Persistent rate limiting (Redis)
- Content versioning and audit log
- More quiz types (stroke order interactive, fill blank)
- Weak-topic review queue
- Performance optimization (React Query caching, image optimization)
- Accessibility pass (keyboard, contrast, focus order)
- Internationalization (i18n)

## 5) KPI Targets for Beta
- Lesson completion rate >= 45%
- Quiz accuracy average >= 70%
- D7 retention >= 25%
- Median lesson duration: 6-12 minutes
- Error rate on core flows < 1%

## 6) Risks and Mitigations
- Risk: AI content quality inconsistency
  Mitigation: reviewer approval + dictionary checks for critical fields
- Risk: API abuse and cost spikes
  Mitigation: rate limits, payload limits, input sanitization
- Risk: Scope creep in lesson builder
  Mitigation: strict block MVP and post-MVP backlog
- Risk: Weak mobile UX in quiz flows
  Mitigation: mobile-first QA and responsive improvements

## 7) Working Agreement
When resuming work after context reset:
1. Read this file first.
2. Check section "Remaining Work".
3. Run `npm test` to verify current state.
4. Continue from the first unchecked item.

## 8) Quick Start
```bash
# Install dependencies
npm install --legacy-peer-deps

# Setup environment (.env)
DATABASE_URL=postgresql://...
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
GOOGLE_GENERATIVE_AI_API_KEY=...

# Database setup
npx prisma migrate dev
npx prisma generate
npm run prisma:seed

# Development
npm run dev

# Testing
npm test
npm run test:watch
```

## 9) Work Log
- 2026-04-14: Created master execution plan. Sprint 0 stabilization.
- 2026-04-14: Added Supabase + Prisma skeleton, first admin endpoints.
- 2026-04-14: Fixed duplicate submit and pinyin mapping bugs.
- 2026-04-17: Extended Prisma schema to 12 models (+LessonBlock, Quiz, Progress).
- 2026-04-17: Built complete admin API (27 endpoints) with full CRUD.
- 2026-04-17: Built learner API (7 endpoints) with enrollment + quiz submit.
- 2026-04-17: Built admin UI (dashboard, courses, course detail, lesson builder).
- 2026-04-17: Built learner UI (browse, course detail, lesson player, my learning).
- 2026-04-17: Added auth system (Google OAuth, login page, auth provider, user menu).
- 2026-04-17: Expanded seed data with sample course + lessons + quiz.
- 2026-04-17: Integrated HanziWriter animation into lesson player.
- 2026-04-17: Added block content editor forms (vocabulary, sentence, explanation).
- 2026-04-17: Replaced all alert() with toast notifications.
- 2026-04-17: Setup Vitest with 74 passing tests.
- 2026-04-17: Improved rate limiting and added AI prompt sanitization.
- 2026-04-17: Updated PLAN.md to reflect actual project state.
