import { z } from "zod"
import { ok } from "@/lib/api-response"
import { parseBody } from "@/lib/parse-body"
import { getAuthContext } from "@/server/auth/get-auth-context"
import { requireRole } from "@/server/policies/require-role"
import { handleRouteError } from "@/server/errors/handle-route-error"
import { parseCourseMarkdown, parseLessonMarkdown } from "@/lib/markdown-parser"
import { courseRepository } from "@/server/repositories/course.repository"
import { moduleRepository } from "@/server/repositories/module.repository"
import { lessonRepository } from "@/server/repositories/lesson.repository"
import { lessonBlockRepository } from "@/server/repositories/lesson-block.repository"
import { quizRepository } from "@/server/repositories/quiz.repository"

const saveSchema = z.object({
  type: z.enum(["course", "lesson"]),
  markdown: z.string().min(10),
  // for course: creates full course with modules/lessons
  level: z.string().optional().default("beginner"),
  language: z.string().optional().default("vi-zh"),
  // for lesson: which module to save into
  moduleId: z.string().uuid().optional(),
  // for lesson: save into existing lesson
  lessonId: z.string().uuid().optional(),
})

export async function POST(req: Request) {
  try {
    const auth = await getAuthContext(true)
    requireRole(auth, ["super_admin", "content_admin"])

    const data = await parseBody(req, saveSchema)

    if (data.type === "course") {
      const parsed = parseCourseMarkdown(data.markdown)

      // Create course
      const course = await courseRepository.create({
        title: parsed.title || "AI Generated Course",
        description: parsed.description || undefined,
        level: data.level as "beginner" | "intermediate" | "advanced",
        languagePair: data.language,
        createdBy: auth.userId,
      })

      // Create modules and lessons
      for (const mod of parsed.modules) {
        const module = await moduleRepository.create({
          courseId: course.id,
          title: mod.title,
          description: mod.description || undefined,
        })

        for (const lesson of mod.lessons) {
          await lessonRepository.create({
            moduleId: module.id,
            title: lesson.title,
            objective: lesson.objective || undefined,
            createdBy: auth.userId,
          })
        }
      }

      return ok({ courseId: course.id, modulesCreated: parsed.modules.length }, undefined, 201)
    }

    if (data.type === "lesson") {
      const parsed = parseLessonMarkdown(data.markdown)

      // If lessonId provided, add blocks to existing lesson
      // If moduleId provided, create new lesson in that module
      let lessonId = data.lessonId

      if (!lessonId && data.moduleId) {
        const lesson = await lessonRepository.create({
          moduleId: data.moduleId,
          title: parsed.title || "AI Generated Lesson",
          objective: parsed.objective || undefined,
          createdBy: auth.userId,
        })
        lessonId = lesson.id
      }

      if (!lessonId) {
        return ok({ error: "Provide moduleId or lessonId" }, undefined, 400)
      }

      let blocksCreated = 0

      // Vocabulary block
      if (parsed.vocabulary.length > 0) {
        await lessonBlockRepository.create({
          lessonId,
          type: "vocabulary",
          content: { characters: parsed.vocabulary },
        })
        blocksCreated++
      }

      // Explanation block
      if (parsed.explanation) {
        await lessonBlockRepository.create({
          lessonId,
          type: "explanation",
          content: { text: parsed.explanation },
        })
        blocksCreated++
      }

      // Sentences block
      if (parsed.sentences.length > 0) {
        await lessonBlockRepository.create({
          lessonId,
          type: "sentence",
          content: { sentences: parsed.sentences },
        })
        blocksCreated++
      }

      // Quiz block with questions
      if (parsed.questions.length > 0) {
        const quizBlock = await lessonBlockRepository.create({
          lessonId,
          type: "quiz",
          content: { description: "AI-generated quiz" },
        })

        for (const q of parsed.questions) {
          if (q.options.length >= 2) {
            // ensure at least one correct answer
            const hasCorrect = q.options.some((o) => o.isCorrect)
            if (!hasCorrect) q.options[0].isCorrect = true

            await quizRepository.create({
              blockId: quizBlock.id,
              type: "multiple_choice",
              prompt: q.prompt,
              points: 1,
              options: q.options,
            })
          }
        }
        blocksCreated++
      }

      return ok({ lessonId, blocksCreated }, undefined, 201)
    }

    return ok({ error: "Invalid type" }, undefined, 400)
  } catch (error) {
    return handleRouteError(error)
  }
}
