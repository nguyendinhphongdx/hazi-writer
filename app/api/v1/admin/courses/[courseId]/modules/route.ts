import { listAdminModulesController, createAdminModuleController } from "@/server/controllers/admin-module.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ courseId: string }>
}

export async function GET(_req: Request, context: RouteParams) {
  try {
    const { courseId } = await context.params
    return await listAdminModulesController(courseId)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function POST(req: Request, context: RouteParams) {
  try {
    const { courseId } = await context.params
    return await createAdminModuleController(req, courseId)
  } catch (error) {
    return handleRouteError(error)
  }
}
