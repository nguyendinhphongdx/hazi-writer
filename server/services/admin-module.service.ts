import { moduleRepository } from "@/server/repositories/module.repository"
import type { CreateModuleInput } from "@/server/schemas/module.schema"

export const adminModuleService = {
  async createModule(courseId: string, input: CreateModuleInput) {
    return moduleRepository.create({
      courseId,
      title: input.title,
      description: input.description,
    })
  },
}