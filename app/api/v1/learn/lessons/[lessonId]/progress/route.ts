import { saveProgressController } from "@/server/controllers/learner.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ lessonId: string }>
}

export async function PATCH(req: Request, context: RouteParams) {
  try {
    const { lessonId } = await context.params
    return await saveProgressController(req, lessonId)
  } catch (error) {
    return handleRouteError(error)
  }
}
