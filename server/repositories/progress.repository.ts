import { prisma } from "@/lib/prisma"

export interface SubmitAttemptInput {
  userId: string
  lessonId: string
  score: number
  totalPoints: number
  earnedPoints: number
  passed: boolean
}

export const progressRepository = {
  // ─── Enrollments ─────────────────────────────────────────────

  async enroll(userId: string, courseId: string) {
    return prisma.enrollment.upsert({
      where: { userId_courseId: { userId, courseId } },
      create: { userId, courseId, status: "active" },
      update: { status: "active" },
    })
  },

  async getEnrollment(userId: string, courseId: string) {
    return prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    })
  },

  async listEnrollments(userId: string) {
    return prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            slug: true,
            level: true,
            coverImageUrl: true,
            estimatedMinutes: true,
            _count: { select: { modules: true } },
          },
        },
      },
      orderBy: { enrolledAt: "desc" },
    })
  },

  // ─── Lesson Attempts ────────────────────────────────────────

  async submitAttempt(data: SubmitAttemptInput) {
    const attempt = await prisma.lessonAttempt.create({
      data: {
        userId: data.userId,
        lessonId: data.lessonId,
        score: data.score,
        totalPoints: data.totalPoints,
        earnedPoints: data.earnedPoints,
        passed: data.passed,
        completedAt: new Date(),
      },
    })

    // upsert lesson progress
    await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: data.userId, lessonId: data.lessonId } },
      create: {
        userId: data.userId,
        lessonId: data.lessonId,
        bestScore: data.score,
        attemptCount: 1,
        completed: data.passed,
      },
      update: {
        bestScore: { set: data.score }, // will handle in service layer for max
        attemptCount: { increment: 1 },
        completed: data.passed ? true : undefined,
      },
    })

    // update best score only if higher
    const progress = await prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId: data.userId, lessonId: data.lessonId } },
    })
    if (progress && data.score > progress.bestScore) {
      await prisma.lessonProgress.update({
        where: { id: progress.id },
        data: { bestScore: data.score },
      })
    }

    return attempt
  },

  // ─── Lesson Progress ────────────────────────────────────────

  async getLessonProgress(userId: string, lessonId: string) {
    return prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    })
  },

  async updateResumePosition(userId: string, lessonId: string, lastBlockOrder: number) {
    return prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: { userId, lessonId, lastBlockOrder },
      update: { lastBlockOrder },
    })
  },

  // ─── Course Progress Overview ───────────────────────────────

  async getCourseProgress(userId: string, courseId: string) {
    const course = await prisma.course.findUniqueOrThrow({
      where: { id: courseId },
      include: {
        modules: {
          orderBy: { orderNo: "asc" },
          include: {
            lessons: {
              orderBy: { orderNo: "asc" },
              select: { id: true, title: true, orderNo: true },
            },
          },
        },
      },
    })

    const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id))
    const progressRecords = await prisma.lessonProgress.findMany({
      where: { userId, lessonId: { in: lessonIds } },
    })

    const progressMap = new Map(progressRecords.map((p) => [p.lessonId, p]))

    return course.modules.map((mod) => ({
      moduleId: mod.id,
      title: mod.title,
      lessons: mod.lessons.map((lesson) => {
        const prog = progressMap.get(lesson.id)
        return {
          lessonId: lesson.id,
          title: lesson.title,
          orderNo: lesson.orderNo,
          completed: prog?.completed ?? false,
          bestScore: prog?.bestScore ?? 0,
          attemptCount: prog?.attemptCount ?? 0,
        }
      }),
    }))
  },
}
