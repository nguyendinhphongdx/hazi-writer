-- CreateEnum
CREATE TYPE "AiProvider" AS ENUM ('google', 'openai', 'anthropic');

-- CreateTable
CREATE TABLE "UserPreference" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "aiProvider" "AiProvider" NOT NULL DEFAULT 'google',
    "aiModel" TEXT NOT NULL DEFAULT 'gemini-2.0-flash',
    "aiApiKey" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserPreference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserPreference_userId_key" ON "UserPreference"("userId");

-- AddForeignKey
ALTER TABLE "UserPreference" ADD CONSTRAINT "UserPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
