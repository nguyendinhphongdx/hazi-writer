import { createQuizQuestionController } from "@/server/controllers/admin-quiz.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ blockId: string }>
}

export async function POST(req: Request, context: RouteParams) {
  try {
    const { blockId } = await context.params
    return await createQuizQuestionController(req, blockId)
  } catch (error) {
    return handleRouteError(error)
  }
}
