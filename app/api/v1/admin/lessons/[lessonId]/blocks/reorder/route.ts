import { reorderBlocksController } from "@/server/controllers/admin-lesson-block.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ lessonId: string }>
}

export async function PATCH(req: Request, context: RouteParams) {
  try {
    const { lessonId } = await context.params
    return await reorderBlocksController(req, lessonId)
  } catch (error) {
    return handleRouteError(error)
  }
}
