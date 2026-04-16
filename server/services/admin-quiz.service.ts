import { HttpError } from "@/server/errors/http-error"
import { lessonBlockRepository } from "@/server/repositories/lesson-block.repository"
import { quizRepository } from "@/server/repositories/quiz.repository"
import type { CreateQuizQuestionInput, UpdateQuizQuestionInput } from "@/server/schemas/quiz.schema"

export const adminQuizService = {
  async createQuestion(blockId: string, input: CreateQuizQuestionInput) {
    const block = await lessonBlockRepository.findById(blockId)
    if (!block) throw new HttpError(404, "NOT_FOUND", "Block not found")
    if (block.type !== "quiz") {
      throw new HttpError(400, "INVALID_BLOCK_TYPE", "Questions can only be added to quiz blocks")
    }

    const hasCorrect = input.options.some((o) => o.isCorrect)
    if (!hasCorrect) {
      throw new HttpError(400, "VALIDATION_ERROR", "At least one option must be correct")
    }

    return quizRepository.create({ blockId, ...input })
  },

  async updateQuestion(id: string, input: UpdateQuizQuestionInput) {
    const question = await quizRepository.findById(id)
    if (!question) throw new HttpError(404, "NOT_FOUND", "Question not found")

    if (input.options) {
      const hasCorrect = input.options.some((o) => o.isCorrect)
      if (!hasCorrect) {
        throw new HttpError(400, "VALIDATION_ERROR", "At least one option must be correct")
      }
    }

    return quizRepository.update(id, input)
  },

  async deleteQuestion(id: string) {
    const question = await quizRepository.findById(id)
    if (!question) throw new HttpError(404, "NOT_FOUND", "Question not found")
    return quizRepository.delete(id)
  },
}
