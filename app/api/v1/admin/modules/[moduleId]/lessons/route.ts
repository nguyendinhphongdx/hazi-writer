import { listAdminLessonsController, createAdminLessonController } from "@/server/controllers/admin-lesson.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ moduleId: string }>
}

export async function GET(_req: Request, context: RouteParams) {
  try {
    const { moduleId } = await context.params
    return await listAdminLessonsController(moduleId)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function POST(req: Request, context: RouteParams) {
  try {
    const { moduleId } = await context.params
    return await createAdminLessonController(req, moduleId)
  } catch (error) {
    return handleRouteError(error)
  }
}
