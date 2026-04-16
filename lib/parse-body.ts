import type { z } from "zod"
import { HttpError } from "@/server/errors/http-error"

export async function parseBody<T extends z.ZodType>(
  req: Request,
  schema: T,
): Promise<z.infer<T>> {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    throw new HttpError(400, "VALIDATION_ERROR", "Invalid JSON body")
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    throw new HttpError(400, "VALIDATION_ERROR", "Payload is invalid", parsed.error.flatten())
  }

  return parsed.data
}
