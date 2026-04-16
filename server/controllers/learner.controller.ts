import { z } from "zod"
import { ok, paginated } from "@/lib/api-response"
import { parseBody } from "@/lib/parse-body"
import { parsePagination } from "@/lib/pagination"
import { getAuthContext } from "@/server/auth/get-auth-context"
import { requireRole } from "@/server/policies/require-role"
import { learnerService } from "@/server/services/learner.service"

// ─── Public: browse courses ────────────────────────────────────

export async function listPublishedCoursesController(req: Request) {
  const pagination = parsePagination(req.url)
  const result = await learnerService.listPublishedCourses(pagination)
  return paginated(result)
}

export async function getCourseDetailController(courseId: string) {
  const course = await learnerService.getCourseDetail(courseId)
  return ok(course)
}

// ─── Auth required: enrollment & progress ──────────────────────

export async function enrollController(req: Request) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["learner", "content_admin", "super_admin"])

  const { courseId } = await parseBody(req, z.object({ courseId: z.string().uuid() }))
  const enrollment = await learnerService.enroll(auth.userId, courseId)
  return ok(enrollment, undefined, 201)
}

export async function myEnrollmentsController() {
  const auth = await getAuthContext(true)
  requireRole(auth, ["learner", "content_admin", "super_admin"])

  const enrollments = await learnerService.getMyEnrollments(auth.userId)
  return ok(enrollments)
}

export async function lessonPlayerController(lessonId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["learner", "content_admin", "super_admin"])

  const data = await learnerService.getLessonForPlayer(auth.userId, lessonId)
  return ok(data)
}

export async function saveProgressController(req: Request, lessonId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["learner", "content_admin", "super_admin"])

  const { lastBlockOrder } = await parseBody(
    req,
    z.object({ lastBlockOrder: z.number().int().min(0) }),
  )
  const progress = await learnerService.saveProgress(auth.userId, lessonId, lastBlockOrder)
  return ok(progress)
}

export async function submitQuizController(req: Request, lessonId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["learner", "content_admin", "super_admin"])

  const { answers } = await parseBody(
    req,
    z.object({
      answers: z.array(
        z.object({
          questionId: z.string().uuid(),
          selectedOptionId: z.string().uuid(),
        }),
      ),
    }),
  )

  const attempt = await learnerService.submitQuizAttempt(auth.userId, lessonId, answers)
  return ok(attempt)
}

export async function courseProgressController(courseId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["learner", "content_admin", "super_admin"])

  const progress = await learnerService.getCourseProgress(auth.userId, courseId)
  return ok(progress)
}
