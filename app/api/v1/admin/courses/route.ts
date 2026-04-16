import { listAdminCoursesController, createAdminCourseController } from "@/server/controllers/admin-course.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

export async function GET(req: Request) {
  try {
    return await listAdminCoursesController(req)
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function POST(req: Request) {
  try {
    return await createAdminCourseController(req)
  } catch (error) {
    return handleRouteError(error)
  }
}
