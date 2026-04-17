import { generateText } from "ai"
import { google } from "@ai-sdk/google"
import { prisma } from "@/lib/prisma"
import { HttpError } from "@/server/errors/http-error"

interface AiConfig {
  provider: string
  model: string
  apiKey: string
}

async function getUserAiConfig(userId: string): Promise<AiConfig> {
  const prefs = await prisma.userPreference.findUnique({
    where: { userId },
  })

  const provider = prefs?.aiProvider ?? "google"
  const model = prefs?.aiModel ?? "gemini-2.0-flash"
  const apiKey =
    prefs?.aiApiKey ||
    (provider === "google"
      ? process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GOOGLE_API_KEY
      : provider === "openai"
        ? process.env.OPENAI_API_KEY
        : process.env.ANTHROPIC_API_KEY) ||
    ""

  if (!apiKey) {
    throw new HttpError(400, "NO_API_KEY", "Please configure your AI API key in Settings > Preferences")
  }

  return { provider, model, apiKey }
}

function createModel(config: AiConfig) {
  // For now, dynamically create based on provider
  // The Vercel AI SDK requires provider-specific imports
  // We'll use google as default and add others via env-based config
  if (config.provider === "google") {
    return google(config.model, { apiKey: config.apiKey })
  }

  // For openai/anthropic, we need their SDK packages
  // Fallback: use google with the provided key
  throw new HttpError(400, "UNSUPPORTED_PROVIDER", `Provider '${config.provider}' requires additional setup. Currently Google Gemini is fully supported.`)
}

export const aiGenerateService = {
  async generateCourseOutline(userId: string, topic: string, level: string, language: string) {
    const config = await getUserAiConfig(userId)
    const model = createModel(config)

    const { text } = await generateText({
      model,
      prompt: `You are an expert Chinese language course designer. Create a detailed course outline in Markdown format.

Topic: ${topic}
Level: ${level}
Target language pair: ${language} (e.g. vi-zh means Vietnamese speakers learning Chinese)

Generate a complete course structure with:

# Course Title
Brief course description (2-3 sentences)

## Module 1: [Module Title]
Module description

### Lesson 1.1: [Lesson Title]
- **Objective**: What the learner will achieve
- **Vocabulary**: List 5-8 key characters with pinyin and meaning
- **Sentences**: 2-3 example sentences
- **Quiz focus**: What to test

### Lesson 1.2: [Lesson Title]
...

## Module 2: [Module Title]
...

Create 3-4 modules with 2-3 lessons each. Keep it practical and progressive.
Use Vietnamese meanings if the language pair includes "vi".
Format everything in clean Markdown.`,
    })

    return text
  },

  async generateLessonContent(userId: string, lessonTitle: string, objective: string, courseContext: string) {
    const config = await getUserAiConfig(userId)
    const model = createModel(config)

    const { text } = await generateText({
      model,
      prompt: `You are an expert Chinese language teacher. Generate detailed lesson content in Markdown format.

Lesson: ${lessonTitle}
Objective: ${objective}
Course context: ${courseContext}

Generate the full lesson content with these sections:

# ${lessonTitle}

## Vocabulary
Create a table of 5-8 Chinese characters:
| Character | Pinyin | Meaning (Vietnamese / English) | Strokes | Difficulty |
|-----------|--------|-------------------------------|---------|------------|

## Explanation
Write a clear explanation of the characters, their structure, radicals, and memory tips.
Include stroke order tips where relevant.

## Example Sentences
Provide 3-5 example sentences using the vocabulary:
- **Chinese**: 你好
- **Pinyin**: nǐ hǎo
- **Meaning**: Xin chào / Hello

## Quiz Questions
Create 4-6 quiz questions in this format:

### Q1: [Question prompt]
- A) Option 1
- B) Option 2
- C) Option 3 ✓
- D) Option 4

Mark correct answers with ✓.
Mix question types: meaning match, pinyin match, character recognition.

Format everything in clean Markdown. Use Vietnamese meanings where appropriate.`,
    })

    return text
  },

  async generateModuleContent(userId: string, moduleTitle: string, courseContext: string) {
    const config = await getUserAiConfig(userId)
    const model = createModel(config)

    const { text } = await generateText({
      model,
      prompt: `You are an expert Chinese language course designer. Generate a module outline with lesson details in Markdown.

Module: ${moduleTitle}
Course context: ${courseContext}

Generate:

# ${moduleTitle}
Module description (2-3 sentences)

## Lessons

### Lesson 1: [Title]
- **Objective**: ...
- **Key vocabulary**: List 5-6 characters briefly
- **Focus**: What skill this lesson develops

### Lesson 2: [Title]
...

### Lesson 3: [Title]
...

Create 3-4 lessons that progressively build skills.
Format in clean Markdown. Use Vietnamese where appropriate.`,
    })

    return text
  },
}
