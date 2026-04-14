import { ok } from "@/lib/api-response"
import { prisma } from "@/lib/prisma"
import { getAuthContext } from "@/server/auth/get-auth-context"
import { HttpError } from "@/server/errors/http-error"
import { requireRole } from "@/server/policies/require-role"
import { createModuleSchema } from "@/server/schemas/module.schema"
import { adminModuleService } from "@/server/services/admin-module.service"

export async function createAdminModuleController(req: Request, courseId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const course = await prisma.course.findUnique({ where: { id: courseId } })
  if (!course) {
    throw new HttpError(404, "NOT_FOUND", "Course not found")
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    throw new HttpError(400, "VALIDATION_ERROR", "Invalid JSON body")
  }

  const parsed = createModuleSchema.safeParse(body)
  if (!parsed.success) {
    throw new HttpError(400, "VALIDATION_ERROR", "Payload is invalid", parsed.error.flatten())
  }

  const module = await adminModuleService.createModule(courseId, parsed.data)
  return ok(module, undefined, 201)
}