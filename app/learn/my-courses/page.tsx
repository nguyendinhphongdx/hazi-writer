"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { BookOpen, Clock, Layers, ChevronRight, GraduationCap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { learnApi } from "@/lib/api-client"

const LEVEL_COLORS: Record<string, string> = {
  beginner: "bg-blue-100 text-blue-700",
  intermediate: "bg-purple-100 text-purple-700",
  advanced: "bg-orange-100 text-orange-700",
}

const STATUS_LABELS: Record<string, string> = {
  active: "In Progress",
  completed: "Completed",
  dropped: "Dropped",
}

export default function MyCoursesPage() {
  const [enrollments, setEnrollments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    learnApi.enrollments
      .list()
      .then((res) => setEnrollments(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Learning</h1>
        <p className="text-gray-500">Your enrolled courses and progress</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="pt-4 pb-4 flex items-center gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-48 bg-gray-200 rounded animate-pulse" />
                    <div className="h-5 w-16 bg-gray-200 rounded-full animate-pulse" />
                  </div>
                  <div className="flex gap-3">
                    <div className="h-3 w-20 bg-gray-100 rounded animate-pulse" />
                    <div className="h-3 w-16 bg-gray-100 rounded animate-pulse" />
                  </div>
                </div>
                <div className="h-5 w-5 bg-gray-200 rounded animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : enrollments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-400 space-y-3">
            <GraduationCap className="h-12 w-12 mx-auto text-gray-300" />
            <p className="text-lg">No courses yet</p>
            <p className="text-sm">Browse available courses and start learning</p>
            <Link href="/learn">
              <Button className="mt-2">Browse Courses</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {enrollments.map((enrollment) => {
            const course = enrollment.course
            return (
              <Link key={enrollment.id} href={`/learn/courses/${course.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="pt-4 pb-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold truncate">{course.title}</h3>
                        <Badge className={LEVEL_COLORS[course.level]} variant="secondary">
                          {course.level}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Layers className="h-3 w-3" /> {course._count?.modules ?? 0} modules
                        </span>
                        {course.estimatedMinutes && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {course.estimatedMinutes} min
                          </span>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {STATUS_LABELS[enrollment.status] ?? enrollment.status}
                        </Badge>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-300 shrink-0" />
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
