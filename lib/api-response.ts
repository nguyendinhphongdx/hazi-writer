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

export function fail(error: ApiErrorBody, status = 400) {
  return Response.json(
    {
      success: false,
      error,
    },
    { status },
  )
}