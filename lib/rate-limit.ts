const REQUEST_WINDOW_MS = 60_000
const MAX_REQUESTS_PER_WINDOW = 15
const requestCounts = new Map<string, { count: number; expiresAt: number }>()

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown"
  return req.headers.get("x-real-ip") ?? "unknown"
}

export function isRateLimited(ip: string): boolean {
  const now = Date.now()

  for (const [key, value] of requestCounts.entries()) {
    if (value.expiresAt <= now) requestCounts.delete(key)
  }

  const current = requestCounts.get(ip)
  if (!current || current.expiresAt <= now) {
    requestCounts.set(ip, { count: 1, expiresAt: now + REQUEST_WINDOW_MS })
    return false
  }

  if (current.count >= MAX_REQUESTS_PER_WINDOW) return true
  current.count += 1
  return false
}
