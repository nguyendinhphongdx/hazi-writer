import { z } from "zod"

const quizOptionSchema = z.object({
  label: z.string().min(1).max(200),
  isCorrect: z.boolean(),
})

export const createQuizQuestionSchema = z.object({
  type: z.enum(["multiple_choice", "stroke_order", "pinyin_match", "meaning_match"]),
  prompt: z.string().min(1).max(500),
  hint: z.string().max(300).optional(),
  points: z.number().int().positive().max(10).default(1),
  options: z.array(quizOptionSchema).min(2).max(6),
})

export const updateQuizQuestionSchema = z.object({
  prompt: z.string().min(1).max(500).optional(),
  hint: z.string().max(300).nullable().optional(),
  points: z.number().int().positive().max(10).optional(),
  options: z.array(quizOptionSchema).min(2).max(6).optional(),
})

export type CreateQuizQuestionInput = z.infer<typeof createQuizQuestionSchema>
export type UpdateQuizQuestionInput = z.infer<typeof updateQuizQuestionSchema>
