import type { LessonStatus } from "@prisma/client"
import { HttpError } from "@/server/errors/http-error"
import { moduleRepository } from "@/server/repositories/module.repository"
import { lessonRepository } from "@/server/repositories/lesson.repository"
import type { CreateLessonInput, UpdateLessonInput } from "@/server/schemas/lesson.schema"

const STATUS_TRANSITIONS: Record<LessonStatus, LessonStatus[]> = {
  draft: ["review", "archived"],
  review: ["draft", "published"],
  published: ["archived"],
  archived: ["draft"],
}

export const adminLessonService = {
  async listLessons(moduleId: string) {
    await requireModuleExists(moduleId)
    return lessonRepository.listByModule(moduleId)
  },

  async getLesson(id: string) {
    const lesson = await lessonRepository.findById(id)
    if (!lesson) throw new HttpError(404, "NOT_FOUND", "Lesson not found")
    return lesson
  },

  async createLesson(moduleId: string, createdBy: string, input: CreateLessonInput) {
    await requireModuleExists(moduleId)
    return lessonRepository.create({ moduleId, createdBy, ...input })
  },

  async updateLesson(id: string, input: UpdateLessonInput) {
    const lesson = await lessonRepository.findById(id)
    if (!lesson) throw new HttpError(404, "NOT_FOUND", "Lesson not found")

    if (lesson.status === "published") {
      throw new HttpError(400, "INVALID_STATE", "Cannot edit a published lesson. Archive it first.")
    }

    return lessonRepository.update(id, input)
  },

  async updateLessonStatus(id: string, newStatus: LessonStatus) {
    const lesson = await lessonRepository.findById(id)
    if (!lesson) throw new HttpError(404, "NOT_FOUND", "Lesson not found")

    const allowed = STATUS_TRANSITIONS[lesson.status]
    if (!allowed.includes(newStatus)) {
      throw new HttpError(
        400,
        "INVALID_TRANSITION",
        `Cannot transition from '${lesson.status}' to '${newStatus}'`,
      )
    }

    if (newStatus === "published" && lesson._count.blocks === 0) {
      throw new HttpError(
        400,
        "INCOMPLETE_CONTENT",
        "Lesson must have at least one content block before publishing",
      )
    }

    return lessonRepository.updateStatus(id, newStatus)
  },

  async deleteLesson(id: string) {
    const lesson = await lessonRepository.findById(id)
    if (!lesson) throw new HttpError(404, "NOT_FOUND", "Lesson not found")

    if (lesson.status === "published") {
      throw new HttpError(400, "INVALID_STATE", "Cannot delete a published lesson. Archive it first.")
    }

    return lessonRepository.delete(id)
  },
}

async function requireModuleExists(moduleId: string) {
  const mod = await moduleRepository.findById(moduleId)
  if (!mod) throw new HttpError(404, "NOT_FOUND", "Module not found")
  return mod
}
