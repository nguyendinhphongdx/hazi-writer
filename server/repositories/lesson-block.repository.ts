import type { BlockType, Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"

export interface CreateBlockRepoInput {
  lessonId: string
  type: BlockType
  content: Prisma.InputJsonValue
}

export const lessonBlockRepository = {
  async listByLesson(lessonId: string) {
    return prisma.lessonBlock.findMany({
      where: { lessonId },
      orderBy: { orderNo: "asc" },
      include: {
        questions: {
          orderBy: { orderNo: "asc" },
          include: { options: { orderBy: { orderNo: "asc" } } },
        },
      },
    })
  },

  async findById(id: string) {
    return prisma.lessonBlock.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { orderNo: "asc" },
          include: { options: { orderBy: { orderNo: "asc" } } },
        },
      },
    })
  },

  async create(data: CreateBlockRepoInput) {
    const maxOrder = await prisma.lessonBlock.aggregate({
      where: { lessonId: data.lessonId },
      _max: { orderNo: true },
    })
    const nextOrder = (maxOrder._max.orderNo ?? 0) + 1

    return prisma.lessonBlock.create({
      data: {
        lessonId: data.lessonId,
        type: data.type,
        content: data.content,
        orderNo: nextOrder,
      },
    })
  },

  async update(id: string, data: { content?: Prisma.InputJsonValue }) {
    return prisma.lessonBlock.update({
      where: { id },
      data,
    })
  },

  async reorder(lessonId: string, blockIds: string[]) {
    await prisma.$transaction(
      blockIds.map((id, index) =>
        prisma.lessonBlock.update({
          where: { id },
          data: { orderNo: index + 1 },
        }),
      ),
    )
  },

  async delete(id: string) {
    const block = await prisma.lessonBlock.findUniqueOrThrow({ where: { id } })

    return prisma.$transaction(async (tx) => {
      await tx.lessonBlock.delete({ where: { id } })
      await tx.lessonBlock.updateMany({
        where: { lessonId: block.lessonId, orderNo: { gt: block.orderNo } },
        data: { orderNo: { decrement: 1 } },
      })
    })
  },
}
