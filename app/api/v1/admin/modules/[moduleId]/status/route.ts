import { updateAdminModuleStatusController } from "@/server/controllers/admin-module.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ moduleId: string }>
}

export async function PATCH(req: Request, context: RouteParams) {
  try {
    const { moduleId } = await context.params
    return await updateAdminModuleStatusController(req, moduleId)
  } catch (error) {
    return handleRouteError(error)
  }
}
