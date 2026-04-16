import { updateQuizQuestionController, deleteQuizQuestionController } from "@/server/controllers/admin-quiz.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ questionId: string }>
}

export async function PATCH(req: Request, context: RouteParams) {
  try {
    const { questionId } = await context.params
    return await updateQuizQuestionController(req, questionId)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function DELETE(_req: Request, context: RouteParams) {
  try {
    const { questionId } = await context.params
    return await deleteQuizQuestionController(questionId)
  } catch (error) {
    return handleRouteError(error)
  }
}
