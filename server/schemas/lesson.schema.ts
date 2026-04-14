import { z } from "zod"

export const createLessonSchema = z.object({
  title: z.string().min(3).max(120),
  objective: z.string().max(1000).optional(),
})

export type CreateLessonInput = z.infer<typeof createLessonSchema>
