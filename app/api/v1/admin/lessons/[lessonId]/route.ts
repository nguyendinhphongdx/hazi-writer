import {
  getAdminLessonController,
  updateAdminLessonController,
  deleteAdminLessonController,
} from "@/server/controllers/admin-lesson.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ lessonId: string }>
}

export async function GET(_req: Request, context: RouteParams) {
  try {
    const { lessonId } = await context.params
    return await getAdminLessonController(lessonId)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function PATCH(req: Request, context: RouteParams) {
  try {
    const { lessonId } = await context.params
    return await updateAdminLessonController(req, lessonId)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function DELETE(_req: Request, context: RouteParams) {
  try {
    const { lessonId } = await context.params
    return await deleteAdminLessonController(lessonId)
  } catch (error) {
    return handleRouteError(error)
  }
}
