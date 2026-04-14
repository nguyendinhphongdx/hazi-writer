import type { RoleCode } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { HttpError } from "@/server/errors/http-error"

export interface AuthContext {
  userId: string
  email: string
  roles: RoleCode[]
}

export async function getAuthContext(required = true): Promise<AuthContext | null> {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error) {
    throw new HttpError(401, "UNAUTHORIZED", "Invalid session", error.message)
  }

  if (!user) {
    if (!required) return null
    throw new HttpError(401, "UNAUTHORIZED", "Authentication required")
  }

  const appUser = await prisma.user.upsert({
    where: { id: user.id },
    create: {
      id: user.id,
      email: user.email ?? `${user.id}@supabase.local`,
      name: (user.user_metadata?.full_name as string | undefined) ?? null,
      googleId: (user.user_metadata?.provider_id as string | undefined) ?? null,
      status: "active",
    },
    update: {
      email: user.email ?? `${user.id}@supabase.local`,
      name: (user.user_metadata?.full_name as string | undefined) ?? null,
    },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  })

  return {
    userId: appUser.id,
    email: appUser.email,
    roles: appUser.userRoles.map((item) => item.role.code),
  }
}