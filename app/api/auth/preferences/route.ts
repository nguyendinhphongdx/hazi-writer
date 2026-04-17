import { prisma } from "@/lib/prisma"
import { getAuthFromCookie } from "@/lib/auth"
import { updatePreferencesSchema } from "@/server/schemas/preferences.schema"

export async function GET() {
  const auth = await getAuthFromCookie()
  if (!auth) return Response.json({ success: false, error: { message: "Unauthorized" } }, { status: 401 })

  const prefs = await prisma.userPreference.findUnique({
    where: { userId: auth.userId },
  })

  return Response.json({
    success: true,
    data: prefs ?? { aiProvider: "google", aiModel: "gemini-2.0-flash", aiApiKey: "" },
  })
}

export async function PUT(req: Request) {
  const auth = await getAuthFromCookie()
  if (!auth) return Response.json({ success: false, error: { message: "Unauthorized" } }, { status: 401 })

  const body = await req.json()
  const parsed = updatePreferencesSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json(
      { success: false, error: { message: "Invalid input", details: parsed.error.flatten() } },
      { status: 400 },
    )
  }

  const data = parsed.data
  const prefs = await prisma.userPreference.upsert({
    where: { userId: auth.userId },
    create: {
      userId: auth.userId,
      aiProvider: data.aiProvider ?? "google",
      aiModel: data.aiModel ?? "gemini-2.0-flash",
      aiApiKey: data.aiApiKey ?? null,
    },
    update: {
      ...(data.aiProvider !== undefined && { aiProvider: data.aiProvider }),
      ...(data.aiModel !== undefined && { aiModel: data.aiModel }),
      ...(data.aiApiKey !== undefined && { aiApiKey: data.aiApiKey || null }),
    },
  })

  return Response.json({ success: true, data: prefs })
}
