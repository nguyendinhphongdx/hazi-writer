import { fail } from "@/lib/api-response"
import { HttpError } from "@/server/errors/http-error"

export function handleRouteError(error: unknown) {
  if (error instanceof HttpError) {
    return fail(
      {
        code: error.code,
        message: error.message,
        details: error.details,
      },
      error.status,
    )
  }

  console.error("Unhandled route error", error)
  return fail(
    {
      code: "INTERNAL_ERROR",
      message: "Internal server error",
    },
    500,
  )
}