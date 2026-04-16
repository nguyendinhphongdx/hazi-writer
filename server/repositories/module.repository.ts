import type { ModuleStatus, Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"

export interface CreateModuleRepoInput {
  courseId: string
  title: string
  description?: string
}

export interface UpdateModuleRepoInput {
  title?: string
  description?: string | null
  orderNo?: number
}

export const moduleRepository = {
  async listByCourse(courseId: string) {
    return prisma.module.findMany({
      where: { courseId },
      orderBy: { orderNo: "asc" },
      include: {
        _count: { select: { lessons: true } },
      },
    })
  },

  async findById(id: string) {
    return prisma.module.findUnique({
      where: { id },
      include: {
        lessons: {
          orderBy: { orderNo: "asc" },
        },
        course: { select: { id: true, title: true, status: true } },
        _count: { select: { lessons: true } },
      },
    })
  },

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

  async update(id: string, data: UpdateModuleRepoInput) {
    const updateData: Prisma.ModuleUpdateInput = {}
    if (data.title !== undefined) updateData.title = data.title
    if (data.description !== undefined) updateData.description = data.description

    if (data.orderNo !== undefined) {
      const mod = await prisma.module.findUniqueOrThrow({ where: { id } })
      await reorderModules(mod.courseId, id, mod.orderNo, data.orderNo)
    }

    return prisma.module.update({ where: { id }, data: updateData })
  },

  async updateStatus(id: string, status: ModuleStatus) {
    return prisma.module.update({ where: { id }, data: { status } })
  },

  async delete(id: string) {
    const mod = await prisma.module.findUniqueOrThrow({ where: { id } })

    return prisma.$transaction(async (tx) => {
      await tx.module.delete({ where: { id } })
      // reorder remaining modules to fill the gap
      await tx.module.updateMany({
        where: { courseId: mod.courseId, orderNo: { gt: mod.orderNo } },
        data: { orderNo: { decrement: 1 } },
      })
    })
  },
}

async function reorderModules(
  courseId: string,
  moduleId: string,
  oldOrder: number,
  newOrder: number,
) {
  if (oldOrder === newOrder) return

  await prisma.$transaction(async (tx) => {
    // temporarily set to 0 to avoid unique constraint
    await tx.module.update({ where: { id: moduleId }, data: { orderNo: 0 } })

    if (newOrder > oldOrder) {
      await tx.module.updateMany({
        where: { courseId, orderNo: { gt: oldOrder, lte: newOrder } },
        data: { orderNo: { decrement: 1 } },
      })
    } else {
      await tx.module.updateMany({
        where: { courseId, orderNo: { gte: newOrder, lt: oldOrder } },
        data: { orderNo: { increment: 1 } },
      })
    }

    await tx.module.update({ where: { id: moduleId }, data: { orderNo: newOrder } })
  })
}
