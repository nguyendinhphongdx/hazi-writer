import { ok } from "@/lib/api-response"
import { parseBody } from "@/lib/parse-body"
import { getAuthContext } from "@/server/auth/get-auth-context"
import { requireRole } from "@/server/policies/require-role"
import { createModuleSchema, updateModuleSchema, updateModuleStatusSchema } from "@/server/schemas/module.schema"
import { adminModuleService } from "@/server/services/admin-module.service"

export async function listAdminModulesController(courseId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin", "reviewer"])

  const modules = await adminModuleService.listModules(courseId)
  return ok(modules)
}

export async function getAdminModuleController(id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin", "reviewer"])

  const mod = await adminModuleService.getModule(id)
  return ok(mod)
}

export async function createAdminModuleController(req: Request, courseId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const data = await parseBody(req, createModuleSchema)
  const mod = await adminModuleService.createModule(courseId, data)
  return ok(mod, undefined, 201)
}

export async function updateAdminModuleController(req: Request, id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const data = await parseBody(req, updateModuleSchema)
  const mod = await adminModuleService.updateModule(id, data)
  return ok(mod)
}

export async function updateAdminModuleStatusController(req: Request, id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const { status } = await parseBody(req, updateModuleStatusSchema)
  const mod = await adminModuleService.updateModuleStatus(id, status)
  return ok(mod)
}

export async function deleteAdminModuleController(id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin"])

  await adminModuleService.deleteModule(id)
  return ok({ deleted: true })
}
