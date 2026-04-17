import { PrismaClient, RoleCode } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

const DEFAULT_ADMIN = {
  email: "admin@hanziwriter.com",
  password: "admin123",
  name: "Admin",
}

async function main() {
  console.log("Seeding roles...")
  const roleSeeds: Array<{ code: RoleCode; name: string }> = [
    { code: "super_admin", name: "Super Admin" },
    { code: "content_admin", name: "Content Admin" },
    { code: "reviewer", name: "Reviewer" },
    { code: "learner", name: "Learner" },
  ]

  for (const role of roleSeeds) {
    await prisma.role.upsert({
      where: { code: role.code },
      create: role,
      update: { name: role.name },
    })
  }
  console.log("Roles seeded.")

  // ─── Create default admin account ─────────────────────────
  const existingAdmin = await prisma.user.findUnique({ where: { email: DEFAULT_ADMIN.email } })
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(DEFAULT_ADMIN.password, 10)
    const admin = await prisma.user.create({
      data: {
        email: DEFAULT_ADMIN.email,
        passwordHash,
        name: DEFAULT_ADMIN.name,
      },
    })

    // assign all roles
    const allRoles = await prisma.role.findMany()
    for (const role of allRoles) {
      await prisma.userRole.create({
        data: { userId: admin.id, roleId: role.id },
      }).catch(() => {})
    }

    console.log(`Default admin created: ${DEFAULT_ADMIN.email} / ${DEFAULT_ADMIN.password}`)
  } else {
    console.log(`Default admin already exists: ${DEFAULT_ADMIN.email}`)
  }

  // ─── Assign super_admin to first user if exists ────────────
  const firstUser = await prisma.user.findFirst({ orderBy: { createdAt: "asc" } })
  if (firstUser) {
    const adminRole = await prisma.role.findUnique({ where: { code: "super_admin" } })
    const learnerRole = await prisma.role.findUnique({ where: { code: "learner" } })
    if (adminRole) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: firstUser.id, roleId: adminRole.id } },
        create: { userId: firstUser.id, roleId: adminRole.id },
        update: {},
      })
      console.log(`Assigned super_admin to ${firstUser.email}`)
    }
    if (learnerRole) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: firstUser.id, roleId: learnerRole.id } },
        create: { userId: firstUser.id, roleId: learnerRole.id },
        update: {},
      })
    }

    // ─── Sample course ──────────────────────────────────────
    console.log("Seeding sample course...")

    const course = await prisma.course.upsert({
      where: { slug: "chinese-basics-for-vietnamese" },
      update: {},
      create: {
        slug: "chinese-basics-for-vietnamese",
        title: "Chinese Basics for Vietnamese Speakers",
        description:
          "Learn the most common Chinese characters with stroke order, pinyin, and Vietnamese meanings. Perfect for beginners.",
        level: "beginner",
        languagePair: "vi-zh",
        estimatedMinutes: 120,
        status: "published",
        publishedAt: new Date(),
        createdBy: firstUser.id,
      },
    })

    // Module 1: Basic Characters
    const mod1 = await prisma.module.upsert({
      where: { courseId_orderNo: { courseId: course.id, orderNo: 1 } },
      update: {},
      create: {
        courseId: course.id,
        title: "Numbers & Basic Characters",
        description: "Learn numbers 1-10 and essential characters",
        orderNo: 1,
        status: "published",
      },
    })

    // Lesson 1: Numbers 1-5
    const lesson1 = await prisma.lesson.upsert({
      where: { moduleId_orderNo: { moduleId: mod1.id, orderNo: 1 } },
      update: {},
      create: {
        moduleId: mod1.id,
        title: "Numbers 1-5",
        objective: "Learn to write and recognize numbers 1 through 5 in Chinese",
        orderNo: 1,
        status: "published",
        passingScore: 60,
        createdBy: firstUser.id,
      },
    })

    // Block 1: Vocabulary
    const block1 = await prisma.lessonBlock.upsert({
      where: { lessonId_orderNo: { lessonId: lesson1.id, orderNo: 1 } },
      update: {},
      create: {
        lessonId: lesson1.id,
        type: "vocabulary",
        orderNo: 1,
        content: {
          characters: [
            { char: "一", pinyin: "yī", meaning: "one / một" },
            { char: "二", pinyin: "èr", meaning: "two / hai" },
            { char: "三", pinyin: "sān", meaning: "three / ba" },
            { char: "四", pinyin: "sì", meaning: "four / bốn" },
            { char: "五", pinyin: "wǔ", meaning: "five / năm" },
          ],
        },
      },
    })

    // Block 2: Explanation
    await prisma.lessonBlock.upsert({
      where: { lessonId_orderNo: { lessonId: lesson1.id, orderNo: 2 } },
      update: {},
      create: {
        lessonId: lesson1.id,
        type: "explanation",
        orderNo: 2,
        content: {
          text: "Chinese numbers 1-3 (一二三) are formed by horizontal strokes. 一 has 1 stroke, 二 has 2 strokes, and 三 has 3 strokes. This makes them very easy to remember! 四 (four) and 五 (five) are more complex but still among the simplest characters.",
        },
      },
    })

    // Block 3: Quiz
    const quizBlock = await prisma.lessonBlock.upsert({
      where: { lessonId_orderNo: { lessonId: lesson1.id, orderNo: 3 } },
      update: {},
      create: {
        lessonId: lesson1.id,
        type: "quiz",
        orderNo: 3,
        content: { description: "Test your knowledge of numbers 1-5" },
      },
    })

    // Quiz questions
    const questions = [
      {
        prompt: "What is the meaning of 三?",
        type: "meaning_match" as const,
        options: [
          { label: "one / một", isCorrect: false },
          { label: "two / hai", isCorrect: false },
          { label: "three / ba", isCorrect: true },
          { label: "five / năm", isCorrect: false },
        ],
      },
      {
        prompt: "Which character represents 'four / bốn'?",
        type: "multiple_choice" as const,
        options: [
          { label: "二", isCorrect: false },
          { label: "四", isCorrect: true },
          { label: "五", isCorrect: false },
          { label: "三", isCorrect: false },
        ],
      },
      {
        prompt: "What is the pinyin for 五?",
        type: "pinyin_match" as const,
        options: [
          { label: "yī", isCorrect: false },
          { label: "sì", isCorrect: false },
          { label: "wǔ", isCorrect: true },
          { label: "sān", isCorrect: false },
        ],
      },
    ]

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      const existingQ = await prisma.quizQuestion.findUnique({
        where: { blockId_orderNo: { blockId: quizBlock.id, orderNo: i + 1 } },
      })
      if (!existingQ) {
        await prisma.quizQuestion.create({
          data: {
            blockId: quizBlock.id,
            type: q.type,
            prompt: q.prompt,
            points: 1,
            orderNo: i + 1,
            options: {
              create: q.options.map((opt, j) => ({
                label: opt.label,
                isCorrect: opt.isCorrect,
                orderNo: j + 1,
              })),
            },
          },
        })
      }
    }

    // Lesson 2: Numbers 6-10
    const lesson2 = await prisma.lesson.upsert({
      where: { moduleId_orderNo: { moduleId: mod1.id, orderNo: 2 } },
      update: {},
      create: {
        moduleId: mod1.id,
        title: "Numbers 6-10",
        objective: "Learn to write and recognize numbers 6 through 10 in Chinese",
        orderNo: 2,
        status: "published",
        passingScore: 60,
        createdBy: firstUser.id,
      },
    })

    await prisma.lessonBlock.upsert({
      where: { lessonId_orderNo: { lessonId: lesson2.id, orderNo: 1 } },
      update: {},
      create: {
        lessonId: lesson2.id,
        type: "vocabulary",
        orderNo: 1,
        content: {
          characters: [
            { char: "六", pinyin: "liù", meaning: "six / sáu" },
            { char: "七", pinyin: "qī", meaning: "seven / bảy" },
            { char: "八", pinyin: "bā", meaning: "eight / tám" },
            { char: "九", pinyin: "jiǔ", meaning: "nine / chín" },
            { char: "十", pinyin: "shí", meaning: "ten / mười" },
          ],
        },
      },
    })

    // Module 2: Common Characters
    const mod2 = await prisma.module.upsert({
      where: { courseId_orderNo: { courseId: course.id, orderNo: 2 } },
      update: {},
      create: {
        courseId: course.id,
        title: "People & Nature",
        description: "Learn characters related to people and nature",
        orderNo: 2,
        status: "published",
      },
    })

    await prisma.lesson.upsert({
      where: { moduleId_orderNo: { moduleId: mod2.id, orderNo: 1 } },
      update: {},
      create: {
        moduleId: mod2.id,
        title: "People Characters",
        objective: "Learn common characters about people: 人大小",
        orderNo: 1,
        status: "published",
        passingScore: 60,
        createdBy: firstUser.id,
      },
    })

    await prisma.lesson.upsert({
      where: { moduleId_orderNo: { moduleId: mod2.id, orderNo: 2 } },
      update: {},
      create: {
        moduleId: mod2.id,
        title: "Nature Characters",
        objective: "Learn characters for nature: 山水火木",
        orderNo: 2,
        status: "draft",
        createdBy: firstUser.id,
      },
    })

    console.log("Sample course seeded.")
  } else {
    console.log("No users found. Skipping sample data (sign in first, then re-run seed).")
  }
}

main()
  .then(async () => {
    console.log("Seed completed.")
    await prisma.$disconnect()
  })
  .catch(async (error) => {
    console.error("Seed failed", error)
    await prisma.$disconnect()
    process.exit(1)
  })
