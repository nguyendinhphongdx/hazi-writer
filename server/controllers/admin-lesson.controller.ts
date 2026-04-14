import { ok } from "@/lib/api-response"
import { prisma } from "@/lib/prisma"
import { getAuthContext } from "@/server/auth/get-auth-context"
import { HttpError } from "@/server/errors/http-error"
import { requireRole } from "@/server/policies/require-role"
import { createLessonSchema } from "@/server/schemas/lesson.schema"
import { adminLessonService } from "@/server/services/admin-lesson.service"

export async function createAdminLessonController(req: Request, moduleId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const module = await prisma.module.findUnique({ where: { id: moduleId } })
  if (!module) {
    throw new HttpError(404, "NOT_FOUND", "Module not found")
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    throw new HttpError(400, "VALIDATION_ERROR", "Invalid JSON body")
  }

  const parsed = createLessonSchema.safeParse(body)
  if (!parsed.success) {
    throw new HttpError(400, "VALIDATION_ERROR", "Payload is invalid", parsed.error.flatten())
  }

  const lesson = await adminLessonService.createLesson(moduleId, auth.userId, parsed.data)
  return ok(lesson, undefined, 201)
}