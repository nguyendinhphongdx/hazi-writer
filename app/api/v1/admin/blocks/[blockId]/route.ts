import { getBlockController, updateBlockController, deleteBlockController } from "@/server/controllers/admin-lesson-block.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

interface RouteParams {
  params: Promise<{ blockId: string }>
}

export async function GET(_req: Request, context: RouteParams) {
  try {
    const { blockId } = await context.params
    return await getBlockController(blockId)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function PATCH(req: Request, context: RouteParams) {
  try {
    const { blockId } = await context.params
    return await updateBlockController(req, blockId)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function DELETE(_req: Request, context: RouteParams) {
  try {
    const { blockId } = await context.params
    return await deleteBlockController(blockId)
  } catch (error) {
    return handleRouteError(error)
  }
}
