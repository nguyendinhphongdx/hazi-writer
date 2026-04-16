import { z } from "zod"

export const createCourseSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(1000).optional(),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  languagePair: z.string().min(2).max(20).default("vi-zh"),
  estimatedMinutes: z.number().int().positive().max(10000).optional(),
})

export const updateCourseSchema = z.object({
  title: z.string().min(3).max(120).optional(),
  description: z.string().max(1000).nullable().optional(),
  level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  languagePair: z.string().min(2).max(20).optional(),
  estimatedMinutes: z.number().int().positive().max(10000).nullable().optional(),
  coverImageUrl: z.string().url().nullable().optional(),
})

export const updateCourseStatusSchema = z.object({
  status: z.enum(["draft", "review", "published", "archived"]),
})

export const listCoursesQuerySchema = z.object({
  status: z.enum(["draft", "review", "published", "archived"]).optional(),
  level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  search: z.string().max(100).optional(),
})

export type CreateCourseInput = z.infer<typeof createCourseSchema>
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>
export type UpdateCourseStatusInput = z.infer<typeof updateCourseStatusSchema>
export type ListCoursesQuery = z.infer<typeof listCoursesQuerySchema>
