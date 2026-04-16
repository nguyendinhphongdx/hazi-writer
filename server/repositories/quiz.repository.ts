import type { QuizType } from "@prisma/client"
import { prisma } from "@/lib/prisma"

export interface CreateQuizQuestionRepoInput {
  blockId: string
  type: QuizType
  prompt: string
  hint?: string
  points: number
  options: { label: string; isCorrect: boolean }[]
}

export interface UpdateQuizQuestionRepoInput {
  prompt?: string
  hint?: string | null
  points?: number
  options?: { label: string; isCorrect: boolean }[]
}

export const quizRepository = {
  async findById(id: string) {
    return prisma.quizQuestion.findUnique({
      where: { id },
      include: { options: { orderBy: { orderNo: "asc" } } },
    })
  },

  async create(data: CreateQuizQuestionRepoInput) {
    const maxOrder = await prisma.quizQuestion.aggregate({
      where: { blockId: data.blockId },
      _max: { orderNo: true },
    })
    const nextOrder = (maxOrder._max.orderNo ?? 0) + 1

    return prisma.quizQuestion.create({
      data: {
        blockId: data.blockId,
        type: data.type,
        prompt: data.prompt,
        hint: data.hint,
        points: data.points,
        orderNo: nextOrder,
        options: {
          create: data.options.map((opt, i) => ({
            label: opt.label,
            isCorrect: opt.isCorrect,
            orderNo: i + 1,
          })),
        },
      },
      include: { options: { orderBy: { orderNo: "asc" } } },
    })
  },

  async update(id: string, data: UpdateQuizQuestionRepoInput) {
    // if options are provided, replace all options
    if (data.options) {
      return prisma.$transaction(async (tx) => {
        await tx.quizOption.deleteMany({ where: { questionId: id } })
        return tx.quizQuestion.update({
          where: { id },
          data: {
            prompt: data.prompt,
            hint: data.hint,
            points: data.points,
            options: {
              create: data.options!.map((opt, i) => ({
                label: opt.label,
                isCorrect: opt.isCorrect,
                orderNo: i + 1,
              })),
            },
          },
          include: { options: { orderBy: { orderNo: "asc" } } },
        })
      })
    }

    return prisma.quizQuestion.update({
      where: { id },
      data: {
        prompt: data.prompt,
        hint: data.hint,
        points: data.points,
      },
      include: { options: { orderBy: { orderNo: "asc" } } },
    })
  },

  async delete(id: string) {
    const question = await prisma.quizQuestion.findUniqueOrThrow({ where: { id } })

    return prisma.$transaction(async (tx) => {
      await tx.quizQuestion.delete({ where: { id } })
      await tx.quizQuestion.updateMany({
        where: { blockId: question.blockId, orderNo: { gt: question.orderNo } },
        data: { orderNo: { decrement: 1 } },
      })
    })
  },
}
