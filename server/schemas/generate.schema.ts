import { z } from "zod"

export const generateRequestSchema = z.object({
  word: z.string().trim().min(1, "Word is required").max(120, "Word is too long"),
})

export type GenerateRequest = z.infer<typeof generateRequestSchema>
