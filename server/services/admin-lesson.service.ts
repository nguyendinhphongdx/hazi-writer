import { lessonRepository } from "@/server/repositories/lesson.repository"
import type { CreateLessonInput } from "@/server/schemas/lesson.schema"

export const adminLessonService = {
  async createLesson(moduleId: string, createdBy: string, input: CreateLessonInput) {
    return lessonRepository.create({
      moduleId,
      createdBy,
      title: input.title,
      objective: input.objective,
    })
  },
}