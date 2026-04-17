const REQUEST_WINDOW_MS = 60_000
const MAX_REQUESTS_PER_WINDOW = 15

// In-memory store with LRU-style cleanup
const requestCounts = new Map<string, { count: number; expiresAt: number }>()
const MAX_ENTRIES = 10_000 // prevent unbounded growth

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown"
  return req.headers.get("x-real-ip") ?? "unknown"
}

export function isRateLimited(ip: string): boolean {
  const now = Date.now()

  // Cleanup expired entries
  for (const [key, value] of requestCounts.entries()) {
    if (value.expiresAt <= now) requestCounts.delete(key)
  }

  // Prevent memory exhaustion from too many unique IPs
  if (requestCounts.size >= MAX_ENTRIES) {
    const oldest = requestCounts.keys().next().value
    if (oldest) requestCounts.delete(oldest)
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

/**
 * Configurable rate limiter for different endpoints.
 * Each endpoint can have its own window and limit.
 */
const limiters = new Map<string, Map<string, { count: number; expiresAt: number }>>()

export function createRateLimiter(opts: { windowMs?: number; max?: number } = {}) {
  const windowMs = opts.windowMs ?? REQUEST_WINDOW_MS
  const max = opts.max ?? MAX_REQUESTS_PER_WINDOW
  const store = new Map<string, { count: number; expiresAt: number }>()

  return {
    check(key: string): { limited: boolean; remaining: number; retryAfterMs: number } {
      const now = Date.now()

      // cleanup
      for (const [k, v] of store.entries()) {
        if (v.expiresAt <= now) store.delete(k)
      }

      if (store.size >= MAX_ENTRIES) {
        const oldest = store.keys().next().value
        if (oldest) store.delete(oldest)
      }

      const current = store.get(key)
      if (!current || current.expiresAt <= now) {
        store.set(key, { count: 1, expiresAt: now + windowMs })
        return { limited: false, remaining: max - 1, retryAfterMs: 0 }
      }

      if (current.count >= max) {
        return { limited: true, remaining: 0, retryAfterMs: current.expiresAt - now }
      }

      current.count += 1
      return { limited: false, remaining: max - current.count, retryAfterMs: 0 }
    },
  }
}
