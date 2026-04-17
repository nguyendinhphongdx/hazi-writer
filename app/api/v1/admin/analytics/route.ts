import { getAnalyticsController } from "@/server/controllers/analytics.controller"
import { handleRouteError } from "@/server/errors/handle-route-error"

export async function GET() {
  try {
    return await getAnalyticsController()
  } catch (error) {
    return handleRouteError(error)
  }
}
