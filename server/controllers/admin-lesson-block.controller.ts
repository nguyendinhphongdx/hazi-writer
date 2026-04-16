import { ok } from "@/lib/api-response"
import { parseBody } from "@/lib/parse-body"
import { getAuthContext } from "@/server/auth/get-auth-context"
import { requireRole } from "@/server/policies/require-role"
import { createLessonBlockSchema, updateLessonBlockSchema, reorderBlocksSchema } from "@/server/schemas/lesson-block.schema"
import { adminLessonBlockService } from "@/server/services/admin-lesson-block.service"

export async function listBlocksController(lessonId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin", "reviewer"])

  const blocks = await adminLessonBlockService.listBlocks(lessonId)
  return ok(blocks)
}

export async function getBlockController(id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin", "reviewer"])

  const block = await adminLessonBlockService.getBlock(id)
  return ok(block)
}

export async function createBlockController(req: Request, lessonId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const data = await parseBody(req, createLessonBlockSchema)
  const block = await adminLessonBlockService.createBlock(lessonId, data)
  return ok(block, undefined, 201)
}

export async function updateBlockController(req: Request, id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const data = await parseBody(req, updateLessonBlockSchema)
  const block = await adminLessonBlockService.updateBlock(id, data)
  return ok(block)
}

export async function reorderBlocksController(req: Request, lessonId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const data = await parseBody(req, reorderBlocksSchema)
  await adminLessonBlockService.reorderBlocks(lessonId, data)
  return ok({ reordered: true })
}

export async function deleteBlockController(id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin"])

  await adminLessonBlockService.deleteBlock(id)
  return ok({ deleted: true })
}
