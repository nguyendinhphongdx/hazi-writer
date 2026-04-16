import type { PaginatedResult } from "@/lib/pagination"

export interface ApiErrorBody {
  code: string
  message: string
  details?: unknown
}

export function ok<T>(data: T, meta?: Record<string, unknown>, status = 200) {
  return Response.json(
    {
      success: true,
      data,
      meta: meta ?? null,
    },
    { status },
  )
}

export function paginated<T>(result: PaginatedResult<T>) {
  return Response.json({
    success: true,
    data: result.items,
    meta: result.meta,
  })
}

export function fail(error: ApiErrorBody, status = 400) {
  return Response.json(
    {
      success: false,
      error,
    },
    { status },
  )
}