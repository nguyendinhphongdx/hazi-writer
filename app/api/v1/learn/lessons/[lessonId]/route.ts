import { lessonPlayerController } from "@/server/controllers/learner.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ lessonId: string }>
}

export async function GET(_req: Request, context: RouteParams) {
  try {
    const { lessonId } = await context.params
    return await lessonPlayerController(lessonId)
  } catch (error) {
    return handleRouteError(error)
  }
}
