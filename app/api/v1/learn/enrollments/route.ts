import { enrollController, myEnrollmentsController } from "@/server/controllers/learner.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

export async function GET() {
  try {
    return await myEnrollmentsController()
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function POST(req: Request) {
  try {
    return await enrollController(req)
  } catch (error) {
    return handleRouteError(error)
  }
}
