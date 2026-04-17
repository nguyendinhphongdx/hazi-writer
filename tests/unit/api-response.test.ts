import { describe, it, expect } from "vitest"
import { ok, fail, paginated } from "@/lib/api-response"

describe("API Response helpers", () => {
  describe("ok", () => {
    it("returns success response with data", async () => {
      const res = ok({ id: "1", name: "Test" })
      const body = await res.json()
      expect(res.status).toBe(200)
      expect(body.success).toBe(true)
      expect(body.data).toEqual({ id: "1", name: "Test" })
      expect(body.meta).toBeNull()
    })

    it("returns custom status code", async () => {
      const res = ok({ created: true }, undefined, 201)
      expect(res.status).toBe(201)
    })

    it("includes meta when provided", async () => {
      const res = ok([], { page: 1, total: 100 })
      const body = await res.json()
      expect(body.meta).toEqual({ page: 1, total: 100 })
    })
  })

  describe("fail", () => {
    it("returns error response", async () => {
      const res = fail({ code: "NOT_FOUND", message: "Not found" }, 404)
      const body = await res.json()
      expect(res.status).toBe(404)
      expect(body.success).toBe(false)
      expect(body.error.code).toBe("NOT_FOUND")
    })

    it("defaults to 400 status", async () => {
      const res = fail({ code: "BAD", message: "Bad request" })
      expect(res.status).toBe(400)
    })
  })

  describe("paginated", () => {
    it("returns paginated response", async () => {
      const res = paginated({
        items: [{ id: "1" }, { id: "2" }],
        meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
      })
      const body = await res.json()
      expect(body.success).toBe(true)
      expect(body.data).toHaveLength(2)
      expect(body.meta.totalPages).toBe(1)
    })
  })
})
