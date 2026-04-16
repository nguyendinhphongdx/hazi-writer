import { submitQuizController } from "@/server/controllers/learner.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ lessonId: string }>
}

export async function POST(req: Request, context: RouteParams) {
  try {
    const { lessonId } = await context.params
    return await submitQuizController(req, lessonId)
  } catch (error) {
    return handleRouteError(error)
  }
}
