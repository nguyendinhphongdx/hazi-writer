import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { signToken, setAuthCookie } from "@/lib/auth"
import { z } from "zod"

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).max(100).optional(),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return Response.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid input" } },
        { status: 400 },
      )
    }

    const { email, password, name } = parsed.data

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return Response.json(
        { success: false, error: { code: "EMAIL_EXISTS", message: "An account with this email already exists" } },
        { status: 409 },
      )
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: { email, passwordHash, name },
    })

    // assign learner role
    const learnerRole = await prisma.role.findUnique({ where: { code: "learner" } })
    if (learnerRole) {
      await prisma.userRole.create({
        data: { userId: user.id, roleId: learnerRole.id },
      })
    }

    const token = signToken({ userId: user.id, email: user.email })
    await setAuthCookie(token)

    return Response.json({
      success: true,
      data: { id: user.id, email: user.email, name: user.name },
    }, { status: 201 })
  } catch (error) {
    console.error("Register error:", error)
    return Response.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "Registration failed" } },
      { status: 500 },
    )
  }
}
