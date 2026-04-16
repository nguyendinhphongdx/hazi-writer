import { ok } from "@/lib/api-response"
import { parseBody } from "@/lib/parse-body"
import { getAuthContext } from "@/server/auth/get-auth-context"
import { requireRole } from "@/server/policies/require-role"
import { createQuizQuestionSchema, updateQuizQuestionSchema } from "@/server/schemas/quiz.schema"
import { adminQuizService } from "@/server/services/admin-quiz.service"

export async function createQuizQuestionController(req: Request, blockId: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const data = await parseBody(req, createQuizQuestionSchema)
  const question = await adminQuizService.createQuestion(blockId, data)
  return ok(question, undefined, 201)
}

export async function updateQuizQuestionController(req: Request, id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin", "content_admin"])

  const data = await parseBody(req, updateQuizQuestionSchema)
  const question = await adminQuizService.updateQuestion(id, data)
  return ok(question)
}

export async function deleteQuizQuestionController(id: string) {
  const auth = await getAuthContext(true)
  requireRole(auth, ["super_admin"])

  await adminQuizService.deleteQuestion(id)
  return ok({ deleted: true })
}
