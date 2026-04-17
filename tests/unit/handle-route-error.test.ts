import { describe, it, expect } from "vitest"
import { handleRouteError } from "@/server/errors/handle-route-error"
import { HttpError } from "@/server/errors/http-error"

describe("handleRouteError", () => {
  it("handles HttpError with correct status and body", async () => {
    const error = new HttpError(403, "FORBIDDEN", "No access")
    const res = handleRouteError(error)
    const body = await res.json()

    expect(res.status).toBe(403)
    expect(body.success).toBe(false)
    expect(body.error.code).toBe("FORBIDDEN")
    expect(body.error.message).toBe("No access")
  })

  it("handles HttpError with details", async () => {
    const error = new HttpError(400, "VALIDATION_ERROR", "Invalid", { field: "title" })
    const res = handleRouteError(error)
    const body = await res.json()

    expect(body.error.details).toEqual({ field: "title" })
  })

  it("handles unknown error as 500", async () => {
    const error = new Error("Something broke")
    const res = handleRouteError(error)
    const body = await res.json()

    expect(res.status).toBe(500)
    expect(body.error.code).toBe("INTERNAL_ERROR")
  })

  it("handles non-Error objects", async () => {
    const res = handleRouteError("string error")
    const body = await res.json()

    expect(res.status).toBe(500)
    expect(body.success).toBe(false)
  })
})
