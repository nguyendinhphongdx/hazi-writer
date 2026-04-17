import { ok } from "@/lib/api-response"
import { parseBody } from "@/lib/parse-body"
import { getAuthContext } from "@/server/auth/get-auth-context"
import { requireRole } from "@/server/policies/require-role"
import { handleRouteError } from "@/server/errors/handle-route-error"
import { aiGenerateService } from "@/server/services/ai-generate.service"
import { z } from "zod"

const generateSchema = z.object({
  type: z.enum(["course", "module", "lesson"]),
  topic: z.string().min(3).max(500),
  level: z.string().optional().default("beginner"),
  language: z.string().optional().default("vi-zh"),
  context: z.string().max(1000).optional().default(""),
  objective: z.string().max(500).optional().default(""),
})

export async function POST(req: Request) {
  try {
    const auth = await getAuthContext(true)
    requireRole(auth, ["super_admin", "content_admin"])

    const data = await parseBody(req, generateSchema)
    let markdown: string

    switch (data.type) {
      case "course":
        markdown = await aiGenerateService.generateCourseOutline(
          auth.userId,
          data.topic,
          data.level,
          data.language,
        )
        break
      case "module":
        markdown = await aiGenerateService.generateModuleContent(
          auth.userId,
          data.topic,
          data.context,
        )
        break
      case "lesson":
        markdown = await aiGenerateService.generateLessonContent(
          auth.userId,
          data.topic,
          data.objective,
          data.context,
        )
        break
    }

    return ok({ markdown })
  } catch (error) {
    return handleRouteError(error)
  }
}
