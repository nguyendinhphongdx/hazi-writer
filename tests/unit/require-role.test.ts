import { describe, it, expect } from "vitest"
import { requireRole } from "@/server/policies/require-role"
import { HttpError } from "@/server/errors/http-error"
import type { AuthContext } from "@/server/auth/get-auth-context"

describe("requireRole", () => {
  const adminAuth: AuthContext = {
    userId: "user-1",
    email: "admin@test.com",
    roles: ["super_admin"],
  }

  const learnerAuth: AuthContext = {
    userId: "user-2",
    email: "learner@test.com",
    roles: ["learner"],
  }

  const multiRoleAuth: AuthContext = {
    userId: "user-3",
    email: "multi@test.com",
    roles: ["content_admin", "learner"],
  }

  it("allows user with matching role", () => {
    expect(() => requireRole(adminAuth, ["super_admin"])).not.toThrow()
  })

  it("allows user with one of multiple allowed roles", () => {
    expect(() => requireRole(learnerAuth, ["learner", "content_admin"])).not.toThrow()
  })

  it("allows user with any matching role from their roles", () => {
    expect(() => requireRole(multiRoleAuth, ["content_admin"])).not.toThrow()
    expect(() => requireRole(multiRoleAuth, ["learner"])).not.toThrow()
  })

  it("throws FORBIDDEN when role not matched", () => {
    expect(() => requireRole(learnerAuth, ["super_admin"])).toThrow(HttpError)
    try {
      requireRole(learnerAuth, ["super_admin"])
    } catch (e) {
      expect((e as HttpError).status).toBe(403)
      expect((e as HttpError).code).toBe("FORBIDDEN")
    }
  })

  it("throws UNAUTHORIZED when auth is null", () => {
    expect(() => requireRole(null, ["learner"])).toThrow(HttpError)
    try {
      requireRole(null, ["learner"])
    } catch (e) {
      expect((e as HttpError).status).toBe(401)
      expect((e as HttpError).code).toBe("UNAUTHORIZED")
    }
  })
})
