import { HttpError } from "@/server/errors/http-error"
import { lessonRepository } from "@/server/repositories/lesson.repository"
import { lessonBlockRepository } from "@/server/repositories/lesson-block.repository"
import type { CreateLessonBlockInput, UpdateLessonBlockInput, ReorderBlocksInput } from "@/server/schemas/lesson-block.schema"

export const adminLessonBlockService = {
  async listBlocks(lessonId: string) {
    await requireLessonExists(lessonId)
    return lessonBlockRepository.listByLesson(lessonId)
  },

  async getBlock(id: string) {
    const block = await lessonBlockRepository.findById(id)
    if (!block) throw new HttpError(404, "NOT_FOUND", "Block not found")
    return block
  },

  async createBlock(lessonId: string, input: CreateLessonBlockInput) {
    const lesson = await requireLessonExists(lessonId)

    if (lesson.status === "published") {
      throw new HttpError(400, "INVALID_STATE", "Cannot add blocks to a published lesson")
    }

    return lessonBlockRepository.create({
      lessonId,
      type: input.type,
      content: input.content,
    })
  },

  async updateBlock(id: string, input: UpdateLessonBlockInput) {
    const block = await lessonBlockRepository.findById(id)
    if (!block) throw new HttpError(404, "NOT_FOUND", "Block not found")

    return lessonBlockRepository.update(id, {
      content: input.content,
    })
  },

  async reorderBlocks(lessonId: string, input: ReorderBlocksInput) {
    await requireLessonExists(lessonId)
    await lessonBlockRepository.reorder(lessonId, input.blockIds)
  },

  async deleteBlock(id: string) {
    const block = await lessonBlockRepository.findById(id)
    if (!block) throw new HttpError(404, "NOT_FOUND", "Block not found")
    return lessonBlockRepository.delete(id)
  },
}

async function requireLessonExists(lessonId: string) {
  const lesson = await lessonRepository.findById(lessonId)
  if (!lesson) throw new HttpError(404, "NOT_FOUND", "Lesson not found")
  return lesson
}
