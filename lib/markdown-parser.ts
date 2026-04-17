/**
 * Parse AI-generated markdown into structured data for saving to DB.
 */

export interface ParsedVocabItem {
  char: string
  pinyin: string
  meaning: string
}

export interface ParsedQuizQuestion {
  prompt: string
  options: { label: string; isCorrect: boolean }[]
}

export interface ParsedLesson {
  title: string
  objective: string
  vocabulary: ParsedVocabItem[]
  explanation: string
  sentences: { chinese: string; pinyin: string; meaning: string }[]
  questions: ParsedQuizQuestion[]
}

export interface ParsedModule {
  title: string
  description: string
  lessons: { title: string; objective: string }[]
}

export interface ParsedCourse {
  title: string
  description: string
  modules: ParsedModule[]
}

export function parseCourseMarkdown(md: string): ParsedCourse {
  const lines = md.split("\n")
  let title = ""
  let description = ""
  const modules: ParsedModule[] = []
  let currentModule: ParsedModule | null = null
  let currentLesson: { title: string; objective: string } | null = null

  for (const line of lines) {
    const trimmed = line.trim()

    // # Course Title
    if (trimmed.startsWith("# ") && !trimmed.startsWith("## ")) {
      title = trimmed.slice(2).trim()
      continue
    }

    // ## Module
    if (trimmed.startsWith("## ")) {
      const moduleTitle = trimmed.slice(3).replace(/^Module\s*\d+[:.]\s*/i, "").trim()
      currentModule = { title: moduleTitle, description: "", lessons: [] }
      modules.push(currentModule)
      currentLesson = null
      continue
    }

    // ### Lesson
    if (trimmed.startsWith("### ")) {
      const lessonTitle = trimmed.slice(4).replace(/^Lesson\s*[\d.]+[:.]\s*/i, "").trim()
      currentLesson = { title: lessonTitle, objective: "" }
      currentModule?.lessons.push(currentLesson)
      continue
    }

    // Objective line
    if (currentLesson && trimmed.match(/^\*?\*?Objective\*?\*?[:\s]/i)) {
      currentLesson.objective = trimmed.replace(/^\*?\*?Objective\*?\*?[:\s]*/i, "").trim()
      continue
    }

    // Module description (first non-empty line after ## that's not ###)
    if (currentModule && !currentLesson && !trimmed.startsWith("#") && trimmed && !currentModule.description) {
      currentModule.description = trimmed
      continue
    }

    // Course description
    if (title && !currentModule && !trimmed.startsWith("#") && trimmed && !description) {
      description = trimmed
    }
  }

  return { title, description, modules }
}

export function parseLessonMarkdown(md: string): ParsedLesson {
  const lines = md.split("\n")
  let title = ""
  let objective = ""
  const vocabulary: ParsedVocabItem[] = []
  let explanation = ""
  const sentences: { chinese: string; pinyin: string; meaning: string }[] = []
  const questions: ParsedQuizQuestion[] = []

  let section = "" // vocabulary | explanation | sentences | quiz
  let currentQuestion: ParsedQuizQuestion | null = null
  let explanationLines: string[] = []

  for (const line of lines) {
    const trimmed = line.trim()

    if (trimmed.startsWith("# ") && !trimmed.startsWith("## ")) {
      title = trimmed.slice(2).trim()
      continue
    }

    if (trimmed.startsWith("## ")) {
      const sectionName = trimmed.slice(3).toLowerCase()
      if (sectionName.includes("vocab")) section = "vocabulary"
      else if (sectionName.includes("explain") || sectionName.includes("explanation")) section = "explanation"
      else if (sectionName.includes("sentence") || sectionName.includes("example")) section = "sentences"
      else if (sectionName.includes("quiz") || sectionName.includes("question")) section = "quiz"
      else section = ""

      if (section !== "explanation" && explanationLines.length > 0) {
        explanation = explanationLines.join("\n").trim()
        explanationLines = []
      }
      continue
    }

    // Parse vocabulary table rows: | 大 | dà | big / lớn | ... |
    if (section === "vocabulary" && trimmed.startsWith("|") && !trimmed.includes("---")) {
      const cells = trimmed.split("|").map((c) => c.trim()).filter(Boolean)
      if (cells.length >= 3 && cells[0] !== "Character" && cells[0] !== "Char") {
        vocabulary.push({
          char: cells[0],
          pinyin: cells[1],
          meaning: cells[2],
        })
      }
      continue
    }

    // Explanation text
    if (section === "explanation" && trimmed) {
      explanationLines.push(trimmed)
      continue
    }

    // Sentences: **Chinese**: ... or - **Chinese**: ...
    if (section === "sentences") {
      const chineseMatch = trimmed.match(/\*?\*?Chinese\*?\*?[:\s]*(.+)/i)
      if (chineseMatch) {
        sentences.push({ chinese: chineseMatch[1].trim(), pinyin: "", meaning: "" })
        continue
      }
      const pinyinMatch = trimmed.match(/\*?\*?Pinyin\*?\*?[:\s]*(.+)/i)
      if (pinyinMatch && sentences.length > 0) {
        sentences[sentences.length - 1].pinyin = pinyinMatch[1].trim()
        continue
      }
      const meaningMatch = trimmed.match(/\*?\*?Meaning\*?\*?[:\s]*(.+)/i)
      if (meaningMatch && sentences.length > 0) {
        sentences[sentences.length - 1].meaning = meaningMatch[1].trim()
        continue
      }
    }

    // Quiz questions: ### Q1: ... or **Q1**: ...
    if (section === "quiz") {
      const qMatch = trimmed.match(/^#{0,3}\s*\*?\*?Q\d+\*?\*?[:\s]*(.+)/i)
      if (qMatch) {
        currentQuestion = { prompt: qMatch[1].trim(), options: [] }
        questions.push(currentQuestion)
        continue
      }

      // Options: - A) Option ✓
      const optMatch = trimmed.match(/^[-*]\s*[A-Da-d][).\]]\s*(.+)/)
      if (optMatch && currentQuestion) {
        const isCorrect = optMatch[1].includes("✓") || optMatch[1].includes("✔") || optMatch[1].includes("(correct)")
        const label = optMatch[1].replace(/[✓✔]/g, "").replace(/\(correct\)/gi, "").trim()
        currentQuestion.options.push({ label, isCorrect })
        continue
      }
    }
  }

  // flush explanation
  if (explanationLines.length > 0) {
    explanation = explanationLines.join("\n").trim()
  }

  return { title, objective, vocabulary, explanation, sentences, questions }
}
