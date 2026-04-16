import { getCourseDetailController } from "@/server/controllers/learner.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ courseId: string }>
}

export async function GET(_req: Request, context: RouteParams) {
  try {
    const { courseId } = await context.params
    return await getCourseDetailController(courseId)
  } catch (error) {
    return handleRouteError(error)
  }
}
