import { ok } from "@/lib/api-response"
import { getAuthContext } from "@/server/auth/get-auth-context"
import { HttpError } from "@/server/errors/http-error"
import { requireRole } from "@/server/policies/require-role"
import { createCourseSchema } from "@/server/schemas/course.schema"
import { adminCourseService } from "@/server/services/admin-course.service"

export async function listAdminCoursesController() {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin", "reviewer"])

  const courses = await adminCourseService.listCourses()
  return ok(courses)
}

export async function createAdminCourseController(req: Request) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  let body: unknown
  try {
    body = await req.json()
  } catch {
    throw new HttpError(400, "VALIDATION_ERROR", "Invalid JSON body")
  }

  const parsed = createCourseSchema.safeParse(body)
  if (!parsed.success) {
    throw new HttpError(400, "VALIDATION_ERROR", "Payload is invalid", parsed.error.flatten())
  }

  const course = await adminCourseService.createCourse(parsed.data, auth.userId)
  return ok(course, undefined, 201)
}