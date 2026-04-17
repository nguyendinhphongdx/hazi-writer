import { prisma } from "@/lib/prisma"

export const analyticsService = {
  async getOverview() {
    const [
      totalCourses,
      publishedCourses,
      totalModules,
      totalLessons,
      totalEnrollments,
      totalAttempts,
      totalUsers,
    ] = await Promise.all([
      prisma.course.count(),
      prisma.course.count({ where: { status: "published" } }),
      prisma.module.count(),
      prisma.lesson.count(),
      prisma.enrollment.count(),
      prisma.lessonAttempt.count(),
      prisma.user.count(),
    ])

    return {
      totalCourses,
      publishedCourses,
      draftCourses: totalCourses - publishedCourses,
      totalModules,
      totalLessons,
      totalEnrollments,
      totalAttempts,
      totalUsers,
    }
  },

  async getEnrollmentsByDay(days = 30) {
    const since = new Date()
    since.setDate(since.getDate() - days)

    const enrollments = await prisma.enrollment.findMany({
      where: { enrolledAt: { gte: since } },
      select: { enrolledAt: true },
      orderBy: { enrolledAt: "asc" },
    })

    // group by day
    const byDay = new Map<string, number>()
    for (const e of enrollments) {
      const day = e.enrolledAt.toISOString().slice(0, 10)
      byDay.set(day, (byDay.get(day) ?? 0) + 1)
    }

    // fill in missing days
    const result: { date: string; count: number }[] = []
    const cursor = new Date(since)
    const today = new Date()
    while (cursor <= today) {
      const day = cursor.toISOString().slice(0, 10)
      result.push({ date: day, count: byDay.get(day) ?? 0 })
      cursor.setDate(cursor.getDate() + 1)
    }

    return result
  },

  async getQuizPerformance() {
    const attempts = await prisma.lessonAttempt.findMany({
      select: { score: true, passed: true },
    })

    if (attempts.length === 0) {
      return { avgScore: 0, passRate: 0, totalAttempts: 0, distribution: [] }
    }

    const totalScore = attempts.reduce((sum, a) => sum + a.score, 0)
    const passedCount = attempts.filter((a) => a.passed).length

    // score distribution: 0-20, 21-40, 41-60, 61-80, 81-100
    const buckets = [
      { range: "0-20", count: 0 },
      { range: "21-40", count: 0 },
      { range: "41-60", count: 0 },
      { range: "61-80", count: 0 },
      { range: "81-100", count: 0 },
    ]
    for (const a of attempts) {
      if (a.score <= 20) buckets[0].count++
      else if (a.score <= 40) buckets[1].count++
      else if (a.score <= 60) buckets[2].count++
      else if (a.score <= 80) buckets[3].count++
      else buckets[4].count++
    }

    return {
      avgScore: Math.round(totalScore / attempts.length),
      passRate: Math.round((passedCount / attempts.length) * 100),
      totalAttempts: attempts.length,
      distribution: buckets,
    }
  },

  async getTopCourses(limit = 5) {
    const courses = await prisma.course.findMany({
      where: { status: "published" },
      select: {
        id: true,
        title: true,
        _count: { select: { enrollments: true } },
      },
      orderBy: { enrollments: { _count: "desc" } },
      take: limit,
    })

    return courses.map((c) => ({
      id: c.id,
      title: c.title,
      enrollments: c._count.enrollments,
    }))
  },

  async getRecentActivity(limit = 10) {
    const [recentEnrollments, recentAttempts] = await Promise.all([
      prisma.enrollment.findMany({
        select: {
          enrolledAt: true,
          user: { select: { name: true, email: true } },
          course: { select: { title: true } },
        },
        orderBy: { enrolledAt: "desc" },
        take: limit,
      }),
      prisma.lessonAttempt.findMany({
        select: {
          startedAt: true,
          score: true,
          passed: true,
          user: { select: { name: true, email: true } },
          lesson: { select: { title: true } },
        },
        orderBy: { startedAt: "desc" },
        take: limit,
      }),
    ])

    const activities = [
      ...recentEnrollments.map((e) => ({
        type: "enrollment" as const,
        date: e.enrolledAt,
        user: e.user.name ?? e.user.email,
        detail: `Enrolled in ${e.course.title}`,
      })),
      ...recentAttempts.map((a) => ({
        type: "attempt" as const,
        date: a.startedAt,
        user: a.user.name ?? a.user.email,
        detail: `${a.passed ? "Passed" : "Failed"} ${a.lesson.title} (${a.score}%)`,
      })),
    ].sort((a, b) => b.date.getTime() - a.date.getTime())

    return activities.slice(0, limit)
  },
}
