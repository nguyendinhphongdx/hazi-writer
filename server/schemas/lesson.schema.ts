import { z } from "zod"

export const createLessonSchema = z.object({
  title: z.string().min(3).max(120),
  objective: z.string().max(1000).optional(),
})

export const updateLessonSchema = z.object({
  title: z.string().min(3).max(120).optional(),
  objective: z.string().max(1000).nullable().optional(),
  orderNo: z.number().int().positive().optional(),
  passingScore: z.number().int().min(0).max(100).optional(),
  minCompletionPercent: z.number().int().min(0).max(100).optional(),
})

export const updateLessonStatusSchema = z.object({
  status: z.enum(["draft", "review", "published", "archived"]),
})

export type CreateLessonInput = z.infer<typeof createLessonSchema>
export type UpdateLessonInput = z.infer<typeof updateLessonSchema>
export type UpdateLessonStatusInput = z.infer<typeof updateLessonStatusSchema>
