import { listPublishedCoursesController } from "@/server/controllers/learner.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

export async function GET(req: Request) {
  try {
    return await listPublishedCoursesController(req)
  } catch (error) {
    return handleRouteError(error)
  }
}
