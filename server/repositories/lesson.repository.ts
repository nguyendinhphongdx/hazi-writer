import { prisma } from "@/lib/prisma"

export interface CreateLessonRepoInput {
  moduleId: string
  title: string
  objective?: string
  createdBy: string
}

export const lessonRepository = {
  async create(data: CreateLessonRepoInput) {
    const maxOrder = await prisma.lesson.aggregate({
      where: { moduleId: data.moduleId },
      _max: { orderNo: true },
    })

    const nextOrder = (maxOrder._max.orderNo ?? 0) + 1

    return prisma.lesson.create({
      data: {
        moduleId: data.moduleId,
        title: data.title,
        objective: data.objective,
        orderNo: nextOrder,
        createdBy: data.createdBy,
      },
    })
  },
}