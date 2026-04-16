import type { LessonStatus, Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"

export interface CreateLessonRepoInput {
  moduleId: string
  title: string
  objective?: string
  createdBy: string
}

export interface UpdateLessonRepoInput {
  title?: string
  objective?: string | null
  orderNo?: number
  passingScore?: number
  minCompletionPercent?: number
}

export const lessonRepository = {
  async listByModule(moduleId: string) {
    return prisma.lesson.findMany({
      where: { moduleId },
      orderBy: { orderNo: "asc" },
      include: {
        _count: { select: { blocks: true } },
      },
    })
  },

  async findById(id: string) {
    return prisma.lesson.findUnique({
      where: { id },
      include: {
        blocks: {
          orderBy: { orderNo: "asc" },
          include: {
            questions: {
              orderBy: { orderNo: "asc" },
              include: { options: { orderBy: { orderNo: "asc" } } },
            },
          },
        },
        module: {
          select: { id: true, title: true, courseId: true },
        },
        creator: { select: { id: true, name: true, email: true } },
        _count: { select: { blocks: true, attempts: true } },
      },
    })
  },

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

  async update(id: string, data: UpdateLessonRepoInput) {
    const updateData: Prisma.LessonUpdateInput = {}
    if (data.title !== undefined) updateData.title = data.title
    if (data.objective !== undefined) updateData.objective = data.objective
    if (data.passingScore !== undefined) updateData.passingScore = data.passingScore
    if (data.minCompletionPercent !== undefined) updateData.minCompletionPercent = data.minCompletionPercent

    if (data.orderNo !== undefined) {
      const lesson = await prisma.lesson.findUniqueOrThrow({ where: { id } })
      await reorderLessons(lesson.moduleId, id, lesson.orderNo, data.orderNo)
    }

    return prisma.lesson.update({ where: { id }, data: updateData })
  },

  async updateStatus(id: string, status: LessonStatus) {
    return prisma.lesson.update({ where: { id }, data: { status } })
  },

  async delete(id: string) {
    const lesson = await prisma.lesson.findUniqueOrThrow({ where: { id } })

    return prisma.$transaction(async (tx) => {
      await tx.lesson.delete({ where: { id } })
      await tx.lesson.updateMany({
        where: { moduleId: lesson.moduleId, orderNo: { gt: lesson.orderNo } },
        data: { orderNo: { decrement: 1 } },
      })
    })
  },
}

async function reorderLessons(
  moduleId: string,
  lessonId: string,
  oldOrder: number,
  newOrder: number,
) {
  if (oldOrder === newOrder) return

  await prisma.$transaction(async (tx) => {
    await tx.lesson.update({ where: { id: lessonId }, data: { orderNo: 0 } })

    if (newOrder > oldOrder) {
      await tx.lesson.updateMany({
        where: { moduleId, orderNo: { gt: oldOrder, lte: newOrder } },
        data: { orderNo: { decrement: 1 } },
      })
    } else {
      await tx.lesson.updateMany({
        where: { moduleId, orderNo: { gte: newOrder, lt: oldOrder } },
        data: { orderNo: { increment: 1 } },
      })
    }

    await tx.lesson.update({ where: { id: lessonId }, data: { orderNo: newOrder } })
  })
}
