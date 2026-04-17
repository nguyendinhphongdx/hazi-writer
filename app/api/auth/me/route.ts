import { prisma } from "@/lib/prisma"
import { getAuthFromCookie } from "@/lib/auth"

export async function GET() {
  const auth = await getAuthFromCookie()
  if (!auth) {
    return Response.json({ success: false, data: null })
  }

  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    include: { userRoles: { include: { role: true } } },
  })

  if (!user) {
    return Response.json({ success: false, data: null })
  }

  return Response.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      roles: user.userRoles.map((ur) => ur.role.code),
    },
  })
}
