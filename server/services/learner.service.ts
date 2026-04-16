import { HttpError } from "@/server/errors/http-error"
import { courseRepository } from "@/server/repositories/course.repository"
import { lessonRepository } from "@/server/repositories/lesson.repository"
import { progressRepository } from "@/server/repositories/progress.repository"

export const learnerService = {
  // ─── Course browsing (published only) ─────────────────────

  async listPublishedCourses(pagination: { page: number; limit: number }) {
    return courseRepository.list({ status: "published" }, pagination)
  },

  async getCourseDetail(courseId: string) {
    const course = await courseRepository.findById(courseId)
    if (!course || course.status !== "published") {
      throw new HttpError(404, "NOT_FOUND", "Course not found")
    }
    return course
  },

  // ─── Enrollment ───────────────────────────────────────────

  async enroll(userId: string, courseId: string) {
    const course = await courseRepository.findById(courseId)
    if (!course || course.status !== "published") {
      throw new HttpError(404, "NOT_FOUND", "Course not found")
    }
    return progressRepository.enroll(userId, courseId)
  },

  async getMyEnrollments(userId: string) {
    return progressRepository.listEnrollments(userId)
  },

  // ──��� Lesson player ───────────────────────────────────────

  async getLessonForPlayer(userId: string, lessonId: string) {
    const lesson = await lessonRepository.findById(lessonId)
    if (!lesson || lesson.status !== "published") {
      throw new HttpError(404, "NOT_FOUND", "Lesson not found")
    }

    // verify enrollment
    const enrollment = await progressRepository.getEnrollment(userId, lesson.module.courseId)
    if (!enrollment) {
      throw new HttpError(403, "NOT_ENROLLED", "You must enroll in the course first")
    }

    const progress = await progressRepository.getLessonProgress(userId, lessonId)

    return {
      lesson,
      progress: progress ?? { lastBlockOrder: 0, bestScore: 0, attemptCount: 0, completed: false },
    }
  },

  async saveProgress(userId: string, lessonId: string, lastBlockOrder: number) {
    return progressRepository.updateResumePosition(userId, lessonId, lastBlockOrder)
  },

  async submitQuizAttempt(
    userId: string,
    lessonId: string,
    answers: { questionId: string; selectedOptionId: string }[],
  ) {
    const lesson = await lessonRepository.findById(lessonId)
    if (!lesson) throw new HttpError(404, "NOT_FOUND", "Lesson not found")

    // collect all quiz questions for this lesson
    const questions = lesson.blocks
      .filter((b) => b.type === "quiz")
      .flatMap((b) => b.questions)

    let totalPoints = 0
    let earnedPoints = 0

    for (const question of questions) {
      totalPoints += question.points
      const answer = answers.find((a) => a.questionId === question.id)
      if (answer) {
        const correctOption = question.options.find((o) => o.isCorrect)
        if (correctOption && correctOption.id === answer.selectedOptionId) {
          earnedPoints += question.points
        }
      }
    }

    const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0
    const passed = score >= lesson.passingScore

    return progressRepository.submitAttempt({
      userId,
      lessonId,
      score,
      totalPoints,
      earnedPoints,
      passed,
    })
  },

  // ─── Course progress ─────────────────────────────────────

  async getCourseProgress(userId: string, courseId: string) {
    const enrollment = await progressRepository.getEnrollment(userId, courseId)
    if (!enrollment) {
      throw new HttpError(403, "NOT_ENROLLED", "You are not enrolled in this course")
    }
    return progressRepository.getCourseProgress(userId, courseId)
  },
}
