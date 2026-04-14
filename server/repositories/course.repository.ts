import type { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"

export interface CreateCourseRepoInput {
  title: string
  description?: string
  level: "beginner" | "intermediate" | "advanced"
  languagePair: string
  estimatedMinutes?: number
  createdBy: string
}

function slugify(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export const courseRepository = {
  async listAll() {
    return prisma.course.findMany({
      orderBy: {
        createdAt: "desc",
      },
    })
  },

  async create(data: CreateCourseRepoInput) {
    const baseSlug = slugify(data.title) || "untitled-course"
    let nextSlug = baseSlug
    let count = 1

    while (await prisma.course.findUnique({ where: { slug: nextSlug } })) {
      count += 1
      nextSlug = `${baseSlug}-${count}`
    }

    const payload: Prisma.CourseCreateInput = {
      title: data.title,
      description: data.description,
      level: data.level,
      languagePair: data.languagePair,
      estimatedMinutes: data.estimatedMinutes,
      slug: nextSlug,
      status: "draft",
      creator: {
        connect: {
          id: data.createdBy,
        },
      },
    }

    return prisma.course.create({ data: payload })
  },
}