import { describe, it, expect } from "vitest"
import { createCourseSchema, updateCourseSchema, updateCourseStatusSchema, listCoursesQuerySchema } from "@/server/schemas/course.schema"
import { createModuleSchema, updateModuleSchema } from "@/server/schemas/module.schema"
import { createLessonSchema, updateLessonSchema } from "@/server/schemas/lesson.schema"
import { createLessonBlockSchema } from "@/server/schemas/lesson-block.schema"
import { createQuizQuestionSchema } from "@/server/schemas/quiz.schema"
import { paginationSchema } from "@/lib/pagination"

describe("Course Schemas", () => {
  describe("createCourseSchema", () => {
    it("accepts valid input", () => {
      const result = createCourseSchema.safeParse({
        title: "Test Course",
        level: "beginner",
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.languagePair).toBe("vi-zh") // default
      }
    })

    it("rejects title shorter than 3 chars", () => {
      const result = createCourseSchema.safeParse({ title: "Ab", level: "beginner" })
      expect(result.success).toBe(false)
    })

    it("rejects invalid level", () => {
      const result = createCourseSchema.safeParse({ title: "Valid Title", level: "expert" })
      expect(result.success).toBe(false)
    })

    it("accepts optional fields", () => {
      const result = createCourseSchema.safeParse({
        title: "Full Course",
        level: "advanced",
        description: "A course",
        estimatedMinutes: 60,
        languagePair: "en-zh",
      })
      expect(result.success).toBe(true)
    })

    it("rejects negative estimatedMinutes", () => {
      const result = createCourseSchema.safeParse({
        title: "Valid Title",
        level: "beginner",
        estimatedMinutes: -10,
      })
      expect(result.success).toBe(false)
    })
  })

  describe("updateCourseSchema", () => {
    it("accepts partial updates", () => {
      const result = updateCourseSchema.safeParse({ title: "New Title" })
      expect(result.success).toBe(true)
    })

    it("accepts nullable fields", () => {
      const result = updateCourseSchema.safeParse({ description: null, estimatedMinutes: null })
      expect(result.success).toBe(true)
    })

    it("accepts empty object", () => {
      const result = updateCourseSchema.safeParse({})
      expect(result.success).toBe(true)
    })
  })

  describe("updateCourseStatusSchema", () => {
    it("accepts valid statuses", () => {
      for (const status of ["draft", "review", "published", "archived"]) {
        const result = updateCourseStatusSchema.safeParse({ status })
        expect(result.success).toBe(true)
      }
    })

    it("rejects invalid status", () => {
      const result = updateCourseStatusSchema.safeParse({ status: "deleted" })
      expect(result.success).toBe(false)
    })
  })

  describe("listCoursesQuerySchema", () => {
    it("accepts empty object", () => {
      const result = listCoursesQuerySchema.safeParse({})
      expect(result.success).toBe(true)
    })

    it("accepts valid filters", () => {
      const result = listCoursesQuerySchema.safeParse({
        status: "published",
        level: "beginner",
        search: "chinese",
      })
      expect(result.success).toBe(true)
    })
  })
})

describe("Module Schemas", () => {
  it("createModuleSchema accepts valid input", () => {
    const result = createModuleSchema.safeParse({ title: "Module One" })
    expect(result.success).toBe(true)
  })

  it("updateModuleSchema accepts orderNo", () => {
    const result = updateModuleSchema.safeParse({ orderNo: 3 })
    expect(result.success).toBe(true)
  })
})

describe("Lesson Schemas", () => {
  it("createLessonSchema accepts valid input", () => {
    const result = createLessonSchema.safeParse({ title: "Lesson One", objective: "Learn basics" })
    expect(result.success).toBe(true)
  })

  it("updateLessonSchema accepts passingScore", () => {
    const result = updateLessonSchema.safeParse({ passingScore: 80 })
    expect(result.success).toBe(true)
  })

  it("updateLessonSchema rejects passingScore > 100", () => {
    const result = updateLessonSchema.safeParse({ passingScore: 150 })
    expect(result.success).toBe(false)
  })
})

describe("LessonBlock Schema", () => {
  it("accepts valid vocabulary block", () => {
    const result = createLessonBlockSchema.safeParse({
      type: "vocabulary",
      content: { characters: [{ char: "大", pinyin: "dà", meaning: "big" }] },
    })
    expect(result.success).toBe(true)
  })

  it("rejects invalid type", () => {
    const result = createLessonBlockSchema.safeParse({ type: "video", content: {} })
    expect(result.success).toBe(false)
  })
})

describe("Quiz Question Schema", () => {
  it("accepts valid question with options", () => {
    const result = createQuizQuestionSchema.safeParse({
      type: "multiple_choice",
      prompt: "What is 大?",
      points: 1,
      options: [
        { label: "big", isCorrect: true },
        { label: "small", isCorrect: false },
      ],
    })
    expect(result.success).toBe(true)
  })

  it("requires at least 2 options", () => {
    const result = createQuizQuestionSchema.safeParse({
      type: "multiple_choice",
      prompt: "What is 大?",
      options: [{ label: "big", isCorrect: true }],
    })
    expect(result.success).toBe(false)
  })

  it("rejects more than 6 options", () => {
    const options = Array.from({ length: 7 }, (_, i) => ({ label: `opt${i}`, isCorrect: i === 0 }))
    const result = createQuizQuestionSchema.safeParse({
      type: "multiple_choice",
      prompt: "Question?",
      options,
    })
    expect(result.success).toBe(false)
  })
})

describe("Pagination Schema", () => {
  it("uses defaults for empty input", () => {
    const result = paginationSchema.safeParse({})
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.page).toBe(1)
      expect(result.data.limit).toBe(20)
    }
  })

  it("coerces string to number", () => {
    const result = paginationSchema.safeParse({ page: "3", limit: "10" })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.page).toBe(3)
      expect(result.data.limit).toBe(10)
    }
  })

  it("rejects limit > 100", () => {
    const result = paginationSchema.safeParse({ limit: 200 })
    expect(result.success).toBe(false)
  })
})
