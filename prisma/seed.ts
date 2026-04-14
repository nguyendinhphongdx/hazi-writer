import { PrismaClient, RoleCode } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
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
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (error) => {
    console.error("Seed failed", error)
    await prisma.$disconnect()
    process.exit(1)
  })