import type { CourseLevel, CourseStatus, Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import type { PaginationInput } from "@/lib/pagination"
import { paginationMeta } from "@/lib/pagination"
import { slugify } from "@/lib/slugify"

export interface CreateCourseRepoInput {
  title: string
  description?: string
  level: "beginner" | "intermediate" | "advanced"
  languagePair: string
  estimatedMinutes?: number
  createdBy: string
}

export interface UpdateCourseRepoInput {
  title?: string
  description?: string | null
  level?: "beginner" | "intermediate" | "advanced"
  languagePair?: string
  estimatedMinutes?: number | null
  coverImageUrl?: string | null
}

export interface ListCoursesFilter {
  status?: CourseStatus
  level?: CourseLevel
  search?: string
}

async function generateUniqueSlug(title: string, excludeId?: string) {
  const baseSlug = slugify(title) || "untitled-course"
  let nextSlug = baseSlug
  let count = 1

  while (true) {
    const existing = await prisma.course.findUnique({ where: { slug: nextSlug } })
    if (!existing || existing.id === excludeId) break
    count += 1
    nextSlug = `${baseSlug}-${count}`
  }

  return nextSlug
}

export const courseRepository = {
  async list(filters: ListCoursesFilter, pagination: PaginationInput) {
    const where: Prisma.CourseWhereInput = {}
    if (filters.status) where.status = filters.status
    if (filters.level) where.level = filters.level
    if (filters.search) {
      where.title = { contains: filters.search, mode: "insensitive" }
    }

    const [items, total] = await Promise.all([
      prisma.course.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (pagination.page - 1) * pagination.limit,
        take: pagination.limit,
        include: {
          _count: { select: { modules: true } },
        },
      }),
      prisma.course.count({ where }),
    ])

    return { items, meta: paginationMeta(pagination.page, pagination.limit, total) }
  },

  async findById(id: string) {
    return prisma.course.findUnique({
      where: { id },
      include: {
        modules: {
          orderBy: { orderNo: "asc" },
          include: {
            lessons: {
              orderBy: { orderNo: "asc" },
              select: { id: true, title: true, status: true, orderNo: true },
            },
            _count: { select: { lessons: true } },
          },
        },
        creator: { select: { id: true, name: true, email: true } },
        _count: { select: { modules: true, enrollments: true } },
      },
    })
  },

  async create(data: CreateCourseRepoInput) {
    const slug = await generateUniqueSlug(data.title)

    return prisma.course.create({
      data: {
        title: data.title,
        description: data.description,
        level: data.level,
        languagePair: data.languagePair,
        estimatedMinutes: data.estimatedMinutes,
        slug,
        status: "draft",
        creator: { connect: { id: data.createdBy } },
      },
    })
  },

  async update(id: string, data: UpdateCourseRepoInput) {
    const updateData: Prisma.CourseUpdateInput = { ...data }

    // regenerate slug if title changed
    if (data.title) {
      updateData.slug = await generateUniqueSlug(data.title, id)
    }

    return prisma.course.update({
      where: { id },
      data: updateData,
    })
  },

  async updateStatus(id: string, status: CourseStatus) {
    return prisma.course.update({
      where: { id },
      data: {
        status,
        publishedAt: status === "published" ? new Date() : undefined,
      },
    })
  },

  async delete(id: string) {
    return prisma.course.delete({ where: { id } })
  },
}
