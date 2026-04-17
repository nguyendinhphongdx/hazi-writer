"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, BookOpen, Clock, Layers, PlayCircle, Lock, CheckCircle2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"
import { learnApi, ApiError } from "@/lib/api-client"
import { LearnCourseDetailSkeleton } from "@/components/skeletons"

const LEVEL_COLORS: Record<string, string> = {
  beginner: "bg-blue-100 text-blue-700",
  intermediate: "bg-purple-100 text-purple-700",
  advanced: "bg-orange-100 text-orange-700",
}

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>()
  const router = useRouter()
  const [course, setCourse] = useState<any>(null)
  const [progress, setProgress] = useState<any[] | null>(null)
  const [enrolled, setEnrolled] = useState(false)
  const [enrolling, setEnrolling] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const courseRes = await learnApi.courses.get(courseId)
        setCourse(courseRes.data)

        // try to get progress (will fail if not enrolled)
        try {
          const progressRes = await learnApi.courses.progress(courseId)
          setProgress(progressRes.data)
          setEnrolled(true)
        } catch {
          // not enrolled or not logged in
        }
      } catch {
        router.push("/learn")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [courseId, router])

  async function handleEnroll() {
    setEnrolling(true)
    try {
      await learnApi.enrollments.create(courseId)
      setEnrolled(true)
      const progressRes = await learnApi.courses.progress(courseId)
      setProgress(progressRes.data)
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to enroll. Please log in first.")
    } finally {
      setEnrolling(false)
    }
  }

  if (loading) return <LearnCourseDetailSkeleton />
  if (!course) return null

  // calculate overall progress
  const totalLessons = progress?.reduce((sum, m) => sum + m.lessons.length, 0) ?? 0
  const completedLessons = progress?.reduce(
    (sum, m) => sum + m.lessons.filter((l: any) => l.completed).length, 0,
  ) ?? 0
  const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <Button variant="ghost" size="sm" onClick={() => router.push("/learn")}>
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Courses
      </Button>

      <div>
        <h1 className="text-3xl font-bold">{course.title}</h1>
        {course.description && <p className="text-gray-500 mt-2">{course.description}</p>}
        <div className="flex items-center gap-3 mt-3">
          <Badge className={LEVEL_COLORS[course.level]} variant="secondary">{course.level}</Badge>
          <span className="text-sm text-gray-400 flex items-center gap-1">
            <Layers className="h-4 w-4" /> {course.modules?.length ?? 0} modules
          </span>
          {course.estimatedMinutes && (
            <span className="text-sm text-gray-400 flex items-center gap-1">
              <Clock className="h-4 w-4" /> {course.estimatedMinutes} min
            </span>
          )}
        </div>
      </div>

      {/* Enrollment / Progress */}
      {!enrolled ? (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="py-6 text-center space-y-3">
            <BookOpen className="h-10 w-10 mx-auto text-blue-500" />
            <p className="font-medium">Ready to start learning?</p>
            <Button onClick={handleEnroll} disabled={enrolling}>
              {enrolling ? "Enrolling..." : "Enroll in this Course"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Your Progress</span>
              <span className="text-gray-500">{completedLessons}/{totalLessons} lessons completed</span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </CardContent>
        </Card>
      )}

      {/* Course Content */}
      <div className="space-y-4">
        {(progress ?? course.modules)?.map((mod: any, mIdx: number) => (
          <Card key={mod.moduleId ?? mod.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <span className="text-xs text-gray-400 font-mono">M{mIdx + 1}</span>
                {mod.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {(mod.lessons ?? []).map((lesson: any) => {
                const isCompleted = lesson.completed
                const lessonId = lesson.lessonId ?? lesson.id
                return (
                  <div
                    key={lessonId}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-gray-50 transition-colors"
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                    ) : enrolled ? (
                      <PlayCircle className="h-5 w-5 text-blue-500 shrink-0" />
                    ) : (
                      <Lock className="h-5 w-5 text-gray-300 shrink-0" />
                    )}
                    <div className="flex-1">
                      {enrolled ? (
                        <Link
                          href={`/learn/lessons/${lessonId}`}
                          className="text-sm font-medium hover:underline"
                        >
                          {lesson.title}
                        </Link>
                      ) : (
                        <span className="text-sm text-gray-400">{lesson.title}</span>
                      )}
                    </div>
                    {isCompleted && lesson.bestScore !== undefined && (
                      <Badge variant="outline" className="text-xs">
                        Best: {lesson.bestScore}%
                      </Badge>
                    )}
                  </div>
                )
              })}
              {(!mod.lessons || mod.lessons.length === 0) && (
                <p className="text-sm text-gray-400 px-3">No lessons available</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
