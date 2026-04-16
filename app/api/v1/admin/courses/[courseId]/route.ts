import {
  getAdminCourseController,
  updateAdminCourseController,
  deleteAdminCourseController,
} from "@/server/controllers/admin-course.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ courseId: string }>
}

export async function GET(_req: Request, context: RouteParams) {
  try {
    const { courseId } = await context.params
    return await getAdminCourseController(courseId)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function PATCH(req: Request, context: RouteParams) {
  try {
    const { courseId } = await context.params
    return await updateAdminCourseController(req, courseId)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function DELETE(_req: Request, context: RouteParams) {
  try {
    const { courseId } = await context.params
    return await deleteAdminCourseController(courseId)
  } catch (error) {
    return handleRouteError(error)
  }
}
