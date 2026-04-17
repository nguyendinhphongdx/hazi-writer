import { ok } from "@/lib/api-response"
import { getAuthContext } from "@/server/auth/get-auth-context"
import { requireRole } from "@/server/policies/require-role"
import { analyticsService } from "@/server/services/analytics.service"

export async function getAnalyticsController() {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const [overview, enrollmentsByDay, quizPerformance, topCourses, recentActivity] =
    await Promise.all([
      analyticsService.getOverview(),
      analyticsService.getEnrollmentsByDay(30),
      analyticsService.getQuizPerformance(),
      analyticsService.getTopCourses(5),
      analyticsService.getRecentActivity(10),
    ])

  return ok({
    overview,
    enrollmentsByDay,
    quizPerformance,
    topCourses,
    recentActivity,
  })
}
