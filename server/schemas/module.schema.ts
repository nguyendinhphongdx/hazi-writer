import { z } from "zod"

export const createModuleSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(1000).optional(),
})

export const updateModuleSchema = z.object({
  title: z.string().min(3).max(120).optional(),
  description: z.string().max(1000).nullable().optional(),
  orderNo: z.number().int().positive().optional(),
})

export const updateModuleStatusSchema = z.object({
  status: z.enum(["draft", "published"]),
})

export type CreateModuleInput = z.infer<typeof createModuleSchema>
export type UpdateModuleInput = z.infer<typeof updateModuleSchema>
export type UpdateModuleStatusInput = z.infer<typeof updateModuleStatusSchema>
