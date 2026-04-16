import { updateAdminLessonStatusController } from "@/server/controllers/admin-lesson.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ lessonId: string }>
}

export async function PATCH(req: Request, context: RouteParams) {
  try {
    const { lessonId } = await context.params
    return await updateAdminLessonStatusController(req, lessonId)
  } catch (error) {
    return handleRouteError(error)
  }
}
