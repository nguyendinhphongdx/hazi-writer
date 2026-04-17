import { z } from "zod"

export const updatePreferencesSchema = z.object({
  aiProvider: z.enum(["google", "openai", "anthropic"]).optional(),
  aiModel: z.string().min(1).max(100).optional(),
  aiApiKey: z.string().max(500).optional(),
})

export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>

export const AI_MODELS: Record<string, { label: string; models: { value: string; label: string }[] }> = {
  google: {
    label: "Google Gemini",
    models: [
      { value: "gemini-2.0-flash", label: "Gemini 2.0 Flash" },
      { value: "gemini-2.0-flash-lite", label: "Gemini 2.0 Flash Lite" },
      { value: "gemini-1.5-pro", label: "Gemini 1.5 Pro" },
      { value: "gemini-1.5-flash", label: "Gemini 1.5 Flash" },
    ],
  },
  openai: {
    label: "OpenAI",
    models: [
      { value: "gpt-4o", label: "GPT-4o" },
      { value: "gpt-4o-mini", label: "GPT-4o Mini" },
      { value: "gpt-4-turbo", label: "GPT-4 Turbo" },
    ],
  },
  anthropic: {
    label: "Anthropic",
    models: [
      { value: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
      { value: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5" },
    ],
  },
}
