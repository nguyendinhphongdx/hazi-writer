import { updateAdminCourseStatusController } from "@/server/controllers/admin-course.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ courseId: string }>
}

export async function PATCH(req: Request, context: RouteParams) {
  try {
    const { courseId } = await context.params
    return await updateAdminCourseStatusController(req, courseId)
  } catch (error) {
    return handleRouteError(error)
  }
}
