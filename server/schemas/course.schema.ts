import { z } from "zod"

export const createCourseSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(1000).optional(),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  languagePair: z.string().min(2).max(20).default("vi-zh"),
  estimatedMinutes: z.number().int().positive().max(10000).optional(),
})

export type CreateCourseInput = z.infer<typeof createCourseSchema>
