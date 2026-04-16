import { ok } from "@/lib/api-response"
import { parseBody } from "@/lib/parse-body"
import { getAuthContext } from "@/server/auth/get-auth-context"
import { requireRole } from "@/server/policies/require-role"
import { createLessonSchema, updateLessonSchema, updateLessonStatusSchema } from "@/server/schemas/lesson.schema"
import { adminLessonService } from "@/server/services/admin-lesson.service"

export async function listAdminLessonsController(moduleId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin", "reviewer"])

  const lessons = await adminLessonService.listLessons(moduleId)
  return ok(lessons)
}

export async function getAdminLessonController(id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin", "reviewer"])

  const lesson = await adminLessonService.getLesson(id)
  return ok(lesson)
}

export async function createAdminLessonController(req: Request, moduleId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const data = await parseBody(req, createLessonSchema)
  const lesson = await adminLessonService.createLesson(moduleId, auth.userId, data)
  return ok(lesson, undefined, 201)
}

export async function updateAdminLessonController(req: Request, id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const data = await parseBody(req, updateLessonSchema)
  const lesson = await adminLessonService.updateLesson(id, data)
  return ok(lesson)
}

export async function updateAdminLessonStatusController(req: Request, id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const { status } = await parseBody(req, updateLessonStatusSchema)
  const lesson = await adminLessonService.updateLessonStatus(id, status)
  return ok(lesson)
}

export async function deleteAdminLessonController(id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin"])

  await adminLessonService.deleteLesson(id)
  return ok({ deleted: true })
}
