import {
  getAdminModuleController,
  updateAdminModuleController,
  deleteAdminModuleController,
} from "@/server/controllers/admin-module.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ moduleId: string }>
}

export async function GET(_req: Request, context: RouteParams) {
  try {
    const { moduleId } = await context.params
    return await getAdminModuleController(moduleId)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function PATCH(req: Request, context: RouteParams) {
  try {
    const { moduleId } = await context.params
    return await updateAdminModuleController(req, moduleId)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function DELETE(_req: Request, context: RouteParams) {
  try {
    const { moduleId } = await context.params
    return await deleteAdminModuleController(moduleId)
  } catch (error) {
    return handleRouteError(error)
  }
}
