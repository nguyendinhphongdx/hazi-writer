# Hanzi Writer - Execution Plan

Last updated: 2026-04-14
Owner: Product + Dev
Project phase: Planning

## 1) Goal
Build an admin-driven Chinese learning platform on top of current Hanzi app:
- Admin can create courses, lessons, vocabulary, sentence practice, and quizzes.
- Learners can study in structured flows and track progress.
- System supports analytics and iterative content improvement.

## 2) Current Baseline (already exists)
- AI generation endpoint for character analysis.
- Main learner page with search, Hanzi animation, comparison mode, speech.
- Some known issues to fix before scale (API hardening, duplicate submit, state sync bugs).

## 3) Scope for MVP
- Admin roles and auth.
- Course -> Module -> Lesson structure.
- Lesson blocks: Vocabulary, Sentence, Quiz, Practice.
- Quiz types: MCQ meaning, pinyin choice, fill blank, sentence reorder.
- Learner progress tracking and lesson completion gating.
- Admin publish flow: Draft -> Review -> Published.

## 4) Execution Roadmap

### Phase 0 - Stabilize existing app (Week 1)
Status: TODO
Tasks:
- [ ] Fix duplicate request on Enter in learner form.
- [ ] Fix incorrect pinyin mapping in multi-character view.
- [ ] Fix comparison component state sync on new results.
- [ ] Add API input validation and max length.
- [ ] Add basic rate limiting for generate endpoint.
Exit criteria:
- No duplicate API calls on Enter.
- API rejects invalid payloads and overly long input.

### Phase 1 - Product and UX foundation (Week 1-2)
Status: TODO
Tasks:
- [ ] Finalize PRD (admin + learner flows).
- [ ] Create IA and screen map.
- [ ] Define design tokens and component standards.
- [ ] Build high-fidelity prototype for admin builder and learner player.
- [ ] Run quick UX validation (5-8 users).
Exit criteria:
- Signed-off PRD and clickable prototype.

### Phase 2 - Data and platform foundation (Week 2-3)
Status: TODO
Tasks:
- [ ] Define DB schema for course content and progress.
- [ ] Implement auth and role model (super admin, content admin, reviewer, learner).
- [ ] Set up migration workflow.
- [ ] Add audit fields and content versioning basics.
Exit criteria:
- Stable schema and role-protected admin routes.

### Phase 3 - Admin content system (Week 3-5)
Status: TODO
Tasks:
- [ ] Course and module management UI.
- [ ] Lesson builder with block architecture.
- [ ] Quiz builder with validation and preview.
- [ ] Draft/review/publish workflow.
Exit criteria:
- Admin can publish a complete lesson without code changes.

### Phase 4 - Learner experience and scoring (Week 5-7)
Status: TODO
Tasks:
- [ ] Lesson player (Learn -> Practice -> Quiz -> Recap).
- [ ] Quiz engine and scoring rules.
- [ ] Progress dashboard and weak-topic review queue.
- [ ] Completion gating and retry logic.
Exit criteria:
- Learner completes full module and receives actionable feedback.

### Phase 5 - Analytics and beta hardening (Week 7-8)
Status: TODO
Tasks:
- [ ] Event tracking (start, complete, answer, retry, drop-off).
- [ ] Admin analytics dashboard.
- [ ] Accessibility pass (keyboard, contrast, focus order).
- [ ] Performance pass (mobile and desktop).
Exit criteria:
- Beta release candidate with baseline KPI instrumentation.

## 5) Prioritized Backlog (top 15)
1. Duplicate submit fix on learner form.
2. Generate API validation + limits.
3. Generate API rate limit.
4. Course/Module/Lesson schema.
5. Role-based admin access.
6. Admin course list + create.
7. Module planner.
8. Lesson builder shell.
9. Vocabulary block editor.
10. Sentence block editor.
11. Quiz block editor.
12. Lesson preview mode.
13. Learner lesson player shell.
14. Quiz runtime + scoring.
15. Progress persistence and dashboard.

## 6) Risks and Mitigations
- Risk: AI content quality inconsistency.
  Mitigation: reviewer approval + dictionary checks for critical fields.
- Risk: API abuse and cost spikes.
  Mitigation: rate limits, payload limits, monitoring.
- Risk: Scope creep in lesson builder.
  Mitigation: strict block MVP and post-MVP backlog.
- Risk: Weak mobile UX in quiz flows.
  Mitigation: mobile-first QA and performance budgets.

## 7) KPI Targets for Beta
- Lesson completion rate >= 45%
- Quiz accuracy average >= 70%
- D7 retention >= 25%
- Median lesson duration: 6-12 minutes
- Error rate on core flows < 1%

## 8) Working Agreement (for context reset safety)
When resuming work after context reset:
1. Read this file first.
2. Check section "Current Sprint" and "Latest Decisions".
3. Continue from the first unchecked item in "Active Tasks".
4. Append new changes to "Work Log".

## 9) Current Sprint
Sprint name: Sprint 0 - Stabilization + Planning
Sprint window: 2026-04-14 to 2026-04-21
Sprint goal: Stabilize current app and lock architecture direction.

### Active Tasks
- [x] A1: Fix duplicate submit and pinyin mapping bugs.
- [x] A2: Harden generate API (validation + rate limit).
- [x] A3: Draft DB schema for course/module/lesson/content blocks.
- [x] A4: Define admin and learner route map.
- [x] A5: Draft wireframes for admin builder and learner player.
- [x] A6: Set up Supabase + Prisma project skeleton.
- [x] A7: Implement role guard and base API response pattern.

### Latest Decisions
- Use phased delivery: stabilize first, then authoring, then learner expansion.
- Keep MVP quiz types to 4 formats only.
- Keep publish workflow simple: Draft -> Review -> Published.
- Stack decision locked: Supabase Auth + Supabase Postgres + Prisma ORM.

## 10) Work Log
- 2026-04-14: Created master execution plan file.
- 2026-04-14: Added docs/UX-FLOW.md with detailed admin and learner UX flows.
- 2026-04-14: Added docs/DB-SCHEMA-DRAFT.md with data model, rules, and migration plan.
- 2026-04-14: Added docs/ARCHITECTURE-SUPABASE-PRISMA.md for FE/BE module design.
- 2026-04-14: Added Supabase + Prisma code skeleton (schema phase 1, middleware, API response, role policy).
- 2026-04-14: Added first admin endpoint with controller/service/repository flow at /api/v1/admin/courses.
- 2026-04-14: Fixed duplicate submit and pinyin mapping bug in learner UI.
- 2026-04-14: Added request validation and basic rate limiting to generate API.
- 2026-04-14: Added docs/WIREFRAMES.md for admin and learner low-fi wireframes.
- 2026-04-14: Implemented admin module and lesson create APIs with controller/service/repository structure.

## 11) Handoff Template
Use this template whenever pausing work:

Date:
Completed:
In progress:
Blocked:
Next 3 actions:
Notes:
