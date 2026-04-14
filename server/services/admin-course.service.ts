import { courseRepository } from "@/server/repositories/course.repository"
import type { CreateCourseInput } from "@/server/schemas/course.schema"

export const adminCourseService = {
  async listCourses() {
    return courseRepository.listAll()
  },

  async createCourse(input: CreateCourseInput, createdBy: string) {
    return courseRepository.create({
      ...input,
      createdBy,
    })
  },
}