import type { RoleCode } from "@prisma/client"
import type { AuthContext } from "@/server/auth/get-auth-context"
import { HttpError } from "@/server/errors/http-error"

export function requireRole(auth: AuthContext | null, allowedRoles: RoleCode[]) {
  if (!auth) {
    throw new HttpError(401, "UNAUTHORIZED", "Authentication required")
  }

  const allowed = auth.roles.some((role) => allowedRoles.includes(role))
  if (!allowed) {
    throw new HttpError(403, "FORBIDDEN", "You do not have permission for this action")
  }
}