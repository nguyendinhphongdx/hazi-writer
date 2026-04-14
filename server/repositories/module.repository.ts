import { prisma } from "@/lib/prisma"

export interface CreateModuleRepoInput {
  courseId: string
  title: string
  description?: string
}

export const moduleRepository = {
  async create(data: CreateModuleRepoInput) {
    const maxOrder = await prisma.module.aggregate({
      where: { courseId: data.courseId },
      _max: { orderNo: true },
    })

    const nextOrder = (maxOrder._max.orderNo ?? 0) + 1

    return prisma.module.create({
      data: {
        courseId: data.courseId,
        title: data.title,
        description: data.description,
        orderNo: nextOrder,
        status: "draft",
      },
    })
  },
}