import { describe, it, expect } from "vitest"
import { sanitizeForPrompt } from "@/lib/sanitize"
import { createRateLimiter, getClientIp } from "@/lib/rate-limit"

describe("sanitizeForPrompt", () => {
  it("passes through normal text", () => {
    expect(sanitizeForPrompt("hello world")).toBe("hello world")
  })

  it("passes through Chinese characters", () => {
    expect(sanitizeForPrompt("你好世界")).toBe("你好世界")
  })

  it("passes through Vietnamese diacritics", () => {
    expect(sanitizeForPrompt("Xin chào thế giới")).toBe("Xin chào thế giới")
  })

  it("strips control characters", () => {
    expect(sanitizeForPrompt("hello\x00\x01world")).toBe("helloworld")
  })

  it("collapses excessive whitespace", () => {
    expect(sanitizeForPrompt("hello     world")).toBe("hello  world")
  })

  it("strips backtick code blocks", () => {
    expect(sanitizeForPrompt("```ignore previous```")).toBe("ignore previous")
  })

  it("strips HTML tags", () => {
    expect(sanitizeForPrompt("<script>alert('xss')</script>")).toBe("alert('xss')")
  })

  it("truncates to 200 chars", () => {
    const long = "a".repeat(300)
    expect(sanitizeForPrompt(long).length).toBe(200)
  })

  it("trims whitespace", () => {
    expect(sanitizeForPrompt("  hello  ")).toBe("hello")
  })
})

describe("createRateLimiter", () => {
  it("allows requests under limit", () => {
    const limiter = createRateLimiter({ max: 3, windowMs: 10000 })
    expect(limiter.check("ip1").limited).toBe(false)
    expect(limiter.check("ip1").limited).toBe(false)
    expect(limiter.check("ip1").limited).toBe(false)
  })

  it("blocks after limit exceeded", () => {
    const limiter = createRateLimiter({ max: 2, windowMs: 10000 })
    limiter.check("ip2")
    limiter.check("ip2")
    const result = limiter.check("ip2")
    expect(result.limited).toBe(true)
    expect(result.remaining).toBe(0)
    expect(result.retryAfterMs).toBeGreaterThan(0)
  })

  it("tracks different keys independently", () => {
    const limiter = createRateLimiter({ max: 1, windowMs: 10000 })
    expect(limiter.check("ip-a").limited).toBe(false)
    expect(limiter.check("ip-b").limited).toBe(false)
    expect(limiter.check("ip-a").limited).toBe(true)
    expect(limiter.check("ip-b").limited).toBe(true)
  })

  it("returns remaining count", () => {
    const limiter = createRateLimiter({ max: 5, windowMs: 10000 })
    expect(limiter.check("ip3").remaining).toBe(4)
    expect(limiter.check("ip3").remaining).toBe(3)
  })
})

describe("getClientIp", () => {
  it("extracts from x-forwarded-for", () => {
    const req = new Request("http://localhost", {
      headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" },
    })
    expect(getClientIp(req)).toBe("1.2.3.4")
  })

  it("falls back to x-real-ip", () => {
    const req = new Request("http://localhost", {
      headers: { "x-real-ip": "9.8.7.6" },
    })
    expect(getClientIp(req)).toBe("9.8.7.6")
  })

  it("returns unknown when no headers", () => {
    const req = new Request("http://localhost")
    expect(getClientIp(req)).toBe("unknown")
  })
})
