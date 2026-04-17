"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { BookOpen, Layers, FileText, Plus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { adminApi } from "@/lib/api-client"
import { DashboardSkeleton } from "@/components/skeletons"

export default function AdminDashboard() {
  const [stats, setStats] = useState({ courses: 0, draft: 0, published: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi.courses
      .list({ limit: "1" })
      .then((res) => {
        const total = res.meta?.total ?? 0
        setStats((prev) => ({ ...prev, courses: total }))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <DashboardSkeleton />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-gray-500 text-sm">Overview of your content</p>
        </div>
        <Link href="/admin/courses">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Course
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.courses}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Modules</CardTitle>
            <Layers className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-400">-</div>
            <p className="text-xs text-gray-400">Linked to courses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Lessons</CardTitle>
            <FileText className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-400">-</div>
            <p className="text-xs text-gray-400">Across all modules</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link href="/admin/courses">
            <Button variant="outline" size="sm">
              <BookOpen className="h-4 w-4 mr-2" />
              Manage Courses
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
