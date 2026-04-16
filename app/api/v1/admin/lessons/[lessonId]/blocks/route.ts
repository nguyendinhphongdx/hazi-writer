import { listBlocksController, createBlockController } from "@/server/controllers/admin-lesson-block.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ lessonId: string }>
}

export async function GET(_req: Request, context: RouteParams) {
  try {
    const { lessonId } = await context.params
    return await listBlocksController(lessonId)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function POST(req: Request, context: RouteParams) {
  try {
    const { lessonId } = await context.params
    return await createBlockController(req, lessonId)
  } catch (error) {
    return handleRouteError(error)
  }
}
