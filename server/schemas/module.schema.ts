import { z } from "zod"

export const createModuleSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(1000).optional(),
})

export type CreateModuleInput = z.infer<typeof createModuleSchema>
