import { createAdminCourseController, listAdminCoursesController } from "@/server/controllers/admin-course.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

export async function GET() {
  try {
    return await listAdminCoursesController()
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