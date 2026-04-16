import type { ModuleStatus } from "@prisma/client"
import { HttpError } from "@/server/errors/http-error"
import { courseRepository } from "@/server/repositories/course.repository"
import { moduleRepository } from "@/server/repositories/module.repository"
import type { CreateModuleInput, UpdateModuleInput } from "@/server/schemas/module.schema"

export const adminModuleService = {
  async listModules(courseId: string) {
    await requireCourseExists(courseId)
    return moduleRepository.listByCourse(courseId)
  },

  async getModule(id: string) {
    const mod = await moduleRepository.findById(id)
    if (!mod) throw new HttpError(404, "NOT_FOUND", "Module not found")
    return mod
  },

  async createModule(courseId: string, input: CreateModuleInput) {
    await requireCourseExists(courseId)
    return moduleRepository.create({ courseId, ...input })
  },

  async updateModule(id: string, input: UpdateModuleInput) {
    const mod = await moduleRepository.findById(id)
    if (!mod) throw new HttpError(404, "NOT_FOUND", "Module not found")
    return moduleRepository.update(id, input)
  },

  async updateModuleStatus(id: string, status: ModuleStatus) {
    const mod = await moduleRepository.findById(id)
    if (!mod) throw new HttpError(404, "NOT_FOUND", "Module not found")

    if (status === "published" && mod._count.lessons === 0) {
      throw new HttpError(
        400,
        "INCOMPLETE_CONTENT",
        "Module must have at least one lesson before publishing",
      )
    }

    return moduleRepository.updateStatus(id, status)
  },

  async deleteModule(id: string) {
    const mod = await moduleRepository.findById(id)
    if (!mod) throw new HttpError(404, "NOT_FOUND", "Module not found")
    return moduleRepository.delete(id)
  },
}

async function requireCourseExists(courseId: string) {
  const course = await courseRepository.findById(courseId)
  if (!course) throw new HttpError(404, "NOT_FOUND", "Course not found")
  return course
}
