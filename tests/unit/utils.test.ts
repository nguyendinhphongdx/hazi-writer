import { describe, it, expect } from "vitest"
import { slugify } from "@/lib/slugify"
import { paginationMeta, parsePagination } from "@/lib/pagination"
import { HttpError } from "@/server/errors/http-error"

describe("slugify", () => {
  it("converts basic string to slug", () => {
    expect(slugify("Hello World")).toBe("hello-world")
  })

  it("handles accented characters", () => {
    expect(slugify("Café Résumé")).toBe("cafe-resume")
  })

  it("removes special characters", () => {
    expect(slugify("Hello! @World #2024")).toBe("hello-world-2024")
  })

  it("collapses multiple separators", () => {
    expect(slugify("hello   ---  world")).toBe("hello-world")
  })

  it("trims leading and trailing hyphens", () => {
    expect(slugify("--hello--")).toBe("hello")
  })

  it("handles empty string", () => {
    expect(slugify("")).toBe("")
  })

  it("handles Chinese characters (stripped by NFKD)", () => {
    // Chinese chars are stripped since they're not \w in ASCII mode
    const result = slugify("学习汉字 Basics")
    expect(result).toBe("basics")
  })
})

describe("paginationMeta", () => {
  it("calculates correct metadata", () => {
    const meta = paginationMeta(2, 10, 45)
    expect(meta).toEqual({
      page: 2,
      limit: 10,
      total: 45,
      totalPages: 5,
    })
  })

  it("handles zero total", () => {
    const meta = paginationMeta(1, 20, 0)
    expect(meta.totalPages).toBe(0)
  })

  it("rounds up total pages", () => {
    const meta = paginationMeta(1, 10, 11)
    expect(meta.totalPages).toBe(2)
  })
})

describe("parsePagination", () => {
  it("parses query params from URL", () => {
    const result = parsePagination("http://localhost/api?page=3&limit=50")
    expect(result.page).toBe(3)
    expect(result.limit).toBe(50)
  })

  it("uses defaults when params missing", () => {
    const result = parsePagination("http://localhost/api")
    expect(result.page).toBe(1)
    expect(result.limit).toBe(20)
  })
})

describe("HttpError", () => {
  it("creates error with all fields", () => {
    const err = new HttpError(404, "NOT_FOUND", "Course not found", { id: "123" })
    expect(err.status).toBe(404)
    expect(err.code).toBe("NOT_FOUND")
    expect(err.message).toBe("Course not found")
    expect(err.details).toEqual({ id: "123" })
    expect(err.name).toBe("HttpError")
  })

  it("is an instance of Error", () => {
    const err = new HttpError(400, "BAD", "bad request")
    expect(err).toBeInstanceOf(Error)
    expect(err).toBeInstanceOf(HttpError)
  })
})
