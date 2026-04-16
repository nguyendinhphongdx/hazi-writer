import type { CourseStatus } from "@prisma/client"
import type { PaginationInput } from "@/lib/pagination"
import { HttpError } from "@/server/errors/http-error"
import { courseRepository } from "@/server/repositories/course.repository"
import type { CreateCourseInput, ListCoursesQuery, UpdateCourseInput } from "@/server/schemas/course.schema"

// valid status transitions
const STATUS_TRANSITIONS: Record<CourseStatus, CourseStatus[]> = {
  draft: ["review", "archived"],
  review: ["draft", "published"],
  published: ["archived"],
  archived: ["draft"],
}

export const adminCourseService = {
  async listCourses(filters: ListCoursesQuery, pagination: PaginationInput) {
    return courseRepository.list(filters, pagination)
  },

  async getCourse(id: string) {
    const course = await courseRepository.findById(id)
    if (!course) throw new HttpError(404, "NOT_FOUND", "Course not found")
    return course
  },

  async createCourse(input: CreateCourseInput, createdBy: string) {
    return courseRepository.create({ ...input, createdBy })
  },

  async updateCourse(id: string, input: UpdateCourseInput) {
    const course = await courseRepository.findById(id)
    if (!course) throw new HttpError(404, "NOT_FOUND", "Course not found")

    if (course.status === "published") {
      throw new HttpError(400, "INVALID_STATE", "Cannot edit a published course. Archive it first.")
    }

    return courseRepository.update(id, input)
  },

  async updateCourseStatus(id: string, newStatus: CourseStatus) {
    const course = await courseRepository.findById(id)
    if (!course) throw new HttpError(404, "NOT_FOUND", "Course not found")

    const allowed = STATUS_TRANSITIONS[course.status]
    if (!allowed.includes(newStatus)) {
      throw new HttpError(
        400,
        "INVALID_TRANSITION",
        `Cannot transition from '${course.status}' to '${newStatus}'`,
      )
    }

    // publishing requires at least one module with at least one lesson
    if (newStatus === "published") {
      const hasContent = course.modules.some((m) => m._count.lessons > 0)
      if (!hasContent) {
        throw new HttpError(
          400,
          "INCOMPLETE_CONTENT",
          "Course must have at least one module with lessons before publishing",
        )
      }
    }

    return courseRepository.updateStatus(id, newStatus)
  },

  async deleteCourse(id: string) {
    const course = await courseRepository.findById(id)
    if (!course) throw new HttpError(404, "NOT_FOUND", "Course not found")

    if (course.status === "published") {
      throw new HttpError(400, "INVALID_STATE", "Cannot delete a published course. Archive it first.")
    }

    return courseRepository.delete(id)
  },
}
