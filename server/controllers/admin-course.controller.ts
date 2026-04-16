import { ok, paginated } from "@/lib/api-response"
import { parseBody } from "@/lib/parse-body"
import { parsePagination } from "@/lib/pagination"
import { getAuthContext } from "@/server/auth/get-auth-context"
import { requireRole } from "@/server/policies/require-role"
import {
  createCourseSchema,
  updateCourseSchema,
  updateCourseStatusSchema,
  listCoursesQuerySchema,
} from "@/server/schemas/course.schema"
import { adminCourseService } from "@/server/services/admin-course.service"

export async function listAdminCoursesController(req: Request) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin", "reviewer"])

  const { searchParams } = new URL(req.url)
  const filters = listCoursesQuerySchema.parse({
    status: searchParams.get("status") ?? undefined,
    level: searchParams.get("level") ?? undefined,
    search: searchParams.get("search") ?? undefined,
  })
  const pagination = parsePagination(req.url)

  const result = await adminCourseService.listCourses(filters, pagination)
  return paginated(result)
}

export async function getAdminCourseController(id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin", "reviewer"])

  const course = await adminCourseService.getCourse(id)
  return ok(course)
}

export async function createAdminCourseController(req: Request) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const data = await parseBody(req, createCourseSchema)
  const course = await adminCourseService.createCourse(data, auth.userId)
  return ok(course, undefined, 201)
}

export async function updateAdminCourseController(req: Request, id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const data = await parseBody(req, updateCourseSchema)
  const course = await adminCourseService.updateCourse(id, data)
  return ok(course)
}

export async function updateAdminCourseStatusController(req: Request, id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const { status } = await parseBody(req, updateCourseStatusSchema)
  const course = await adminCourseService.updateCourseStatus(id, status)
  return ok(course)
}

export async function deleteAdminCourseController(id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin"])

  await adminCourseService.deleteCourse(id)
  return ok({ deleted: true })
}
