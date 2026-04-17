"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft, ArrowRight, CheckCircle2, XCircle, RotateCcw,
  Trophy, BookOpen, Volume2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { CharacterCard } from "@/components/learn/character-card"
import { toast } from "sonner"
import { learnApi, ApiError } from "@/lib/api-client"
import { LessonPlayerSkeleton } from "@/components/skeletons"

type Phase = "learn" | "quiz" | "recap"

export default function LessonPlayerPage() {
  const { lessonId } = useParams<{ lessonId: string }>()
  const router = useRouter()

  const [lesson, setLesson] = useState<any>(null)
  const [progress, setProgress] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Player state
  const [phase, setPhase] = useState<Phase>("learn")
  const [currentBlockIdx, setCurrentBlockIdx] = useState(0)
  const [answers, setAnswers] = useState<Map<string, string>>(new Map())
  const [result, setResult] = useState<any>(null)
  const [submitting, setSubmitting] = useState(false)

  const fetchLesson = useCallback(async () => {
    try {
      const res = await learnApi.lessons.get(lessonId)
      setLesson(res.data.lesson)
      setProgress(res.data.progress)

      // resume from saved position
      const lastBlock = res.data.progress?.lastBlockOrder ?? 0
      if (lastBlock > 0) {
        const idx = res.data.lesson.blocks.findIndex((b: any) => b.orderNo === lastBlock)
        if (idx >= 0) setCurrentBlockIdx(idx)
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load lesson")
    } finally {
      setLoading(false)
    }
  }, [lessonId])

  useEffect(() => { fetchLesson() }, [fetchLesson])

  const blocks = lesson?.blocks ?? []
  const learnBlocks = blocks.filter((b: any) => b.type !== "quiz")
  const quizQuestions = blocks
    .filter((b: any) => b.type === "quiz")
    .flatMap((b: any) => b.questions ?? [])

  const totalSteps =
    phase === "learn" ? learnBlocks.length :
    phase === "quiz" ? quizQuestions.length : 1
  const currentStep =
    phase === "learn" ? currentBlockIdx :
    phase === "quiz" ? currentBlockIdx : 0
  const progressPercent = totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0

  function handleNext() {
    if (phase === "learn") {
      if (currentBlockIdx < learnBlocks.length - 1) {
        const nextIdx = currentBlockIdx + 1
        setCurrentBlockIdx(nextIdx)
        // save progress
        learnApi.lessons.saveProgress(lessonId, learnBlocks[nextIdx]?.orderNo ?? 0).catch(() => {})
      } else {
        // move to quiz phase
        if (quizQuestions.length > 0) {
          setPhase("quiz")
          setCurrentBlockIdx(0)
        } else {
          handleSubmit()
        }
      }
    } else if (phase === "quiz") {
      if (currentBlockIdx < quizQuestions.length - 1) {
        setCurrentBlockIdx(currentBlockIdx + 1)
      } else {
        handleSubmit()
      }
    }
  }

  function handlePrev() {
    if (currentBlockIdx > 0) setCurrentBlockIdx(currentBlockIdx - 1)
  }

  function selectAnswer(questionId: string, optionId: string) {
    setAnswers((prev) => new Map(prev).set(questionId, optionId))
  }

  async function handleSubmit() {
    setSubmitting(true)
    try {
      const answerArray = Array.from(answers.entries()).map(([questionId, selectedOptionId]) => ({
        questionId,
        selectedOptionId,
      }))
      const res = await learnApi.lessons.submit(lessonId, answerArray)
      setResult(res.data)
      setPhase("recap")
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to submit")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LessonPlayerSkeleton />
  if (error) return <div className="text-center py-12 text-red-500">{error}</div>
  if (!lesson) return null

  return (
    <div className="max-w-2xl mx-auto space-y-4 px-1 sm:px-0">
      {/* Header */}
      <div className="flex items-center gap-2 sm:gap-3">
        <Button variant="ghost" size="sm" className="shrink-0" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="font-semibold truncate">{lesson.title}</h1>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Badge variant="outline" className="capitalize">{phase}</Badge>
            <span>{currentStep + 1} / {totalSteps}</span>
          </div>
        </div>
      </div>

      <Progress value={progressPercent} className="h-1.5" />

      {/* ─── Learn Phase ─────────────────────────────── */}
      {phase === "learn" && learnBlocks[currentBlockIdx] && (
        <LearnBlock block={learnBlocks[currentBlockIdx]} />
      )}

      {/* ─── Quiz Phase ──────────────────────────────── */}
      {phase === "quiz" && quizQuestions[currentBlockIdx] && (
        <QuizQuestionCard
          question={quizQuestions[currentBlockIdx]}
          selectedId={answers.get(quizQuestions[currentBlockIdx].id)}
          onSelect={(optId) => selectAnswer(quizQuestions[currentBlockIdx].id, optId)}
        />
      )}

      {/* ─── Recap Phase ─────────────────────────────── */}
      {phase === "recap" && result && (
        <RecapCard result={result} lesson={lesson} onRetry={() => {
          setPhase("learn")
          setCurrentBlockIdx(0)
          setAnswers(new Map())
          setResult(null)
        }} />
      )}

      {/* Navigation */}
      {phase !== "recap" && (
        <div className="flex items-center justify-between pt-2 pb-4 sm:pb-2 sticky bottom-0 bg-gray-50/95 backdrop-blur -mx-1 px-1 sm:mx-0 sm:px-0 sm:static sm:bg-transparent sm:backdrop-blur-none">
          <Button variant="outline" size="sm" onClick={handlePrev} disabled={currentBlockIdx === 0}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Previous
          </Button>

          {phase === "quiz" && currentBlockIdx === quizQuestions.length - 1 ? (
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Answers"}
            </Button>
          ) : phase === "learn" && currentBlockIdx === learnBlocks.length - 1 && quizQuestions.length === 0 ? (
            <Button onClick={handleSubmit} disabled={submitting}>
              Complete Lesson
            </Button>
          ) : (
            <Button onClick={handleNext}>
              Next <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Sub-components ─────────────────────────────────────────

function LearnBlock({ block }: { block: any }) {
  if (block.type === "vocabulary") {
    const chars = block.content?.characters ?? []
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="h-4 w-4" /> Vocabulary
          </CardTitle>
          <p className="text-xs text-gray-400">Click a character to see stroke animation</p>
        </CardHeader>
        <CardContent>
          {chars.length === 0 ? (
            <p className="text-gray-400">No characters in this block</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {chars.map((c: any, i: number) => (
                <CharacterCard key={i} char={c.char} pinyin={c.pinyin} meaning={c.meaning} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  if (block.type === "sentence") {
    const sentences = block.content?.sentences ?? []
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sentences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {sentences.map((s: any, i: number) => (
            <div key={i} className="space-y-1">
              <p className="text-xl font-medium">{s.chinese}</p>
              <p className="text-sm text-blue-600">{s.pinyin}</p>
              <p className="text-sm text-gray-500">{s.meaning}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  if (block.type === "explanation") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Explanation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <p>{block.content?.text ?? ""}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return null
}

function QuizQuestionCard({
  question,
  selectedId,
  onSelect,
}: {
  question: any
  selectedId?: string
  onSelect: (optionId: string) => void
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-1">
          <Badge variant="outline" className="capitalize">{question.type.replace("_", " ")}</Badge>
          <span>{question.points} pts</span>
        </div>
        <CardTitle className="text-lg">{question.prompt}</CardTitle>
        {question.hint && <p className="text-sm text-gray-400 mt-1">Hint: {question.hint}</p>}
      </CardHeader>
      <CardContent className="space-y-2">
        {question.options?.map((opt: any) => (
          <button
            key={opt.id}
            onClick={() => onSelect(opt.id)}
            className={`w-full text-left px-4 py-4 sm:py-3 rounded-lg border-2 transition-colors text-base sm:text-sm touch-manipulation ${
              selectedId === opt.id
                ? "border-blue-500 bg-blue-50 text-blue-700"
                : "border-gray-200 hover:border-gray-300 hover:bg-gray-50 active:bg-gray-100"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </CardContent>
    </Card>
  )
}

function RecapCard({
  result,
  lesson,
  onRetry,
}: {
  result: any
  lesson: any
  onRetry: () => void
}) {
  const passed = result.passed
  const router = useRouter()

  return (
    <Card className={passed ? "border-green-200" : "border-orange-200"}>
      <CardContent className="py-8 text-center space-y-4">
        {passed ? (
          <Trophy className="h-16 w-16 mx-auto text-yellow-500" />
        ) : (
          <XCircle className="h-16 w-16 mx-auto text-orange-400" />
        )}

        <h2 className="text-2xl font-bold">
          {passed ? "Congratulations!" : "Keep Practicing!"}
        </h2>

        <div className="text-4xl font-bold">
          <span className={passed ? "text-green-600" : "text-orange-500"}>
            {result.score}%
          </span>
        </div>

        <p className="text-gray-500">
          {result.earnedPoints}/{result.totalPoints} points earned
          {!passed && ` (need ${lesson.passingScore}% to pass)`}
        </p>

        <div className="flex gap-3 justify-center pt-2">
          <Button variant="outline" onClick={onRetry}>
            <RotateCcw className="h-4 w-4 mr-1" /> Try Again
          </Button>
          <Button onClick={() => router.back()}>
            {passed ? "Continue" : "Back to Course"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
