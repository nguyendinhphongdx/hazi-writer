import { z } from "zod"

export const createLessonBlockSchema = z.object({
  type: z.enum(["vocabulary", "sentence", "explanation", "quiz"]),
  content: z.record(z.unknown()), // JSON content varies by type
})

export const updateLessonBlockSchema = z.object({
  content: z.record(z.unknown()).optional(),
  orderNo: z.number().int().positive().optional(),
})

export const reorderBlocksSchema = z.object({
  blockIds: z.array(z.string().uuid()),
})

export type CreateLessonBlockInput = z.infer<typeof createLessonBlockSchema>
export type UpdateLessonBlockInput = z.infer<typeof updateLessonBlockSchema>
export type ReorderBlocksInput = z.infer<typeof reorderBlocksSchema>
