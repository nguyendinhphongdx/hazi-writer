import type { RoleCode } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { getAuthFromCookie } from "@/lib/auth"
import { HttpError } from "@/server/errors/http-error"

export interface AuthContext {
  userId: string
  email: string
  roles: RoleCode[]
}

export async function getAuthContext(required: true): Promise<AuthContext>
export async function getAuthContext(required?: boolean): Promise<AuthContext | null>
export async function getAuthContext(required = true): Promise<AuthContext | null> {
  const jwt = await getAuthFromCookie()

  if (!jwt) {
    if (!required) return null
    throw new HttpError(401, "UNAUTHORIZED", "Authentication required")
  }

  const user = await prisma.user.findUnique({
    where: { id: jwt.userId },
    include: {
      userRoles: {
        include: { role: true },
      },
    },
  })

  if (!user || user.status !== "active") {
    if (!required) return null
    throw new HttpError(401, "UNAUTHORIZED", "Authentication required")
  }

  return {
    userId: user.id,
    email: user.email,
    roles: user.userRoles.map((item) => item.role.code),
  }
}
