"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft, Plus, Pencil, Trash2, ChevronDown, ChevronRight,
  Send, Archive, RotateCcw, FileText, Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { adminApi, ApiError } from "@/lib/api-client"
import { CourseDetailSkeleton } from "@/components/skeletons"
import { AiGenerateDialog } from "@/components/admin/ai-generate-dialog"

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700",
  review: "bg-yellow-100 text-yellow-700",
  published: "bg-green-100 text-green-700",
  archived: "bg-red-100 text-red-700",
}

const STATUS_ACTIONS: Record<string, { label: string; next: string; icon: any }[]> = {
  draft: [
    { label: "Submit for Review", next: "review", icon: Send },
    { label: "Archive", next: "archived", icon: Archive },
  ],
  review: [
    { label: "Publish", next: "published", icon: Send },
    { label: "Back to Draft", next: "draft", icon: RotateCcw },
  ],
  published: [{ label: "Archive", next: "archived", icon: Archive }],
  archived: [{ label: "Restore to Draft", next: "draft", icon: RotateCcw }],
}

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>()
  const router = useRouter()
  const [course, setCourse] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Edit state
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({ title: "", description: "", level: "" })

  // Module creation
  const [moduleDialogOpen, setModuleDialogOpen] = useState(false)
  const [moduleForm, setModuleForm] = useState({ title: "", description: "" })

  // Lesson creation
  const [lessonDialogOpen, setLessonDialogOpen] = useState(false)
  const [lessonModuleId, setLessonModuleId] = useState("")
  const [lessonForm, setLessonForm] = useState({ title: "", objective: "" })

  // Expanded modules
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set())

  // AI generate
  const [aiDialogOpen, setAiDialogOpen] = useState(false)
  const [aiType, setAiType] = useState<"course" | "module" | "lesson">("course")

  const fetchCourse = useCallback(async () => {
    try {
      const res = await adminApi.courses.get(courseId)
      setCourse(res.data)
      setEditForm({ title: res.data.title, description: res.data.description ?? "", level: res.data.level })
      // expand all modules by default
      setExpandedModules(new Set(res.data.modules?.map((m: any) => m.id) ?? []))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load course")
    } finally {
      setLoading(false)
    }
  }, [courseId])

  useEffect(() => { fetchCourse() }, [fetchCourse])

  async function handleUpdateCourse() {
    try {
      await adminApi.courses.update(courseId, editForm)
      setEditing(false)
      fetchCourse()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to update")
    }
  }

  async function handleStatusChange(newStatus: string) {
    try {
      await adminApi.courses.updateStatus(courseId, newStatus)
      fetchCourse()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to update status")
    }
  }

  async function handleCreateModule() {
    try {
      await adminApi.modules.create(courseId, moduleForm)
      setModuleDialogOpen(false)
      setModuleForm({ title: "", description: "" })
      fetchCourse()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to create module")
    }
  }

  async function handleCreateLesson() {
    try {
      await adminApi.lessons.create(lessonModuleId, lessonForm)
      setLessonDialogOpen(false)
      setLessonForm({ title: "", objective: "" })
      fetchCourse()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to create lesson")
    }
  }

  async function handleDeleteModule(id: string) {
    if (!confirm("Delete this module and all its lessons?")) return
    try {
      await adminApi.modules.delete(id)
      fetchCourse()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to delete")
    }
  }

  async function handleDeleteLesson(id: string) {
    if (!confirm("Delete this lesson?")) return
    try {
      await adminApi.lessons.delete(id)
      fetchCourse()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to delete")
    }
  }

  function toggleModule(id: string) {
    setExpandedModules((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  if (loading) return <CourseDetailSkeleton />
  if (error) return <div className="text-center py-12 text-red-500">{error}</div>
  if (!course) return null

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl px-1 sm:px-0">
      {/* Header */}
      <div className="flex items-start gap-2 sm:gap-4">
        <Button variant="ghost" size="sm" className="shrink-0" onClick={() => router.push("/admin/courses")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          {editing ? (
            <div className="space-y-3">
              <Input
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              />
              <Textarea
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                rows={2}
              />
              <Select value={editForm.level} onValueChange={(v) => setEditForm({ ...editForm, level: v })}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleUpdateCourse}>Save</Button>
                <Button size="sm" variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold">{course.title}</h1>
                <Badge className={STATUS_COLORS[course.status]}>{course.status}</Badge>
              </div>
              {course.description && <p className="text-gray-500 mt-1">{course.description}</p>}
              <div className="flex items-center gap-2 mt-2 text-sm text-gray-400">
                <Badge variant="outline">{course.level}</Badge>
                <span>{course._count?.modules ?? 0} modules</span>
                <span>{course._count?.enrollments ?? 0} enrollments</span>
              </div>
            </>
          )}
        </div>
        {!editing && course.status !== "published" && (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4 mr-1" /> Edit
          </Button>
        )}
      </div>

      {/* Status Actions */}
      <Card>
        <CardContent className="pt-4 flex flex-wrap gap-2">
          {(STATUS_ACTIONS[course.status] ?? []).map((action) => (
            <Button
              key={action.next}
              variant={action.next === "published" ? "default" : "outline"}
              size="sm"
              onClick={() => handleStatusChange(action.next)}
            >
              <action.icon className="h-4 w-4 mr-1" />
              {action.label}
            </Button>
          ))}
        </CardContent>
      </Card>

      {/* Modules & Lessons */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Modules & Lessons</h2>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => { setAiType("course"); setAiDialogOpen(true) }}>
            <Sparkles className="h-4 w-4 mr-1" /> AI Generate
          </Button>
          <Button size="sm" onClick={() => setModuleDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add Module
          </Button>
        </div>
      </div>

      {course.modules?.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-gray-400">
            No modules yet. Add your first module to get started.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {course.modules?.map((mod: any, idx: number) => (
            <Card key={mod.id}>
              <CardHeader
                className="cursor-pointer py-3 px-4"
                onClick={() => toggleModule(mod.id)}
              >
                <div className="flex items-center gap-3">
                  {expandedModules.has(mod.id) ? (
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 font-mono">M{idx + 1}</span>
                      <CardTitle className="text-base">{mod.title}</CardTitle>
                      <Badge variant="outline" className="text-xs">{mod._count?.lessons ?? 0} lessons</Badge>
                    </div>
                  </div>
                  <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setLessonModuleId(mod.id); setLessonDialogOpen(true) }}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteModule(mod.id)}>
                      <Trash2 className="h-3 w-3 text-red-400" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {expandedModules.has(mod.id) && (
                <CardContent className="pt-0 pb-3 px-4">
                  {mod.lessons?.length === 0 ? (
                    <p className="text-sm text-gray-400 pl-7">No lessons yet</p>
                  ) : (
                    <div className="space-y-1 pl-7">
                      {mod.lessons?.map((lesson: any, lIdx: number) => (
                        <div
                          key={lesson.id}
                          className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-gray-50 group"
                        >
                          <FileText className="h-4 w-4 text-gray-400" />
                          <span className="text-xs text-gray-400 font-mono">L{lIdx + 1}</span>
                          <Link
                            href={`/admin/courses/${courseId}/lessons/${lesson.id}`}
                            className="flex-1 text-sm hover:underline"
                          >
                            {lesson.title}
                          </Link>
                          <Badge className={STATUS_COLORS[lesson.status]} variant="secondary">
                            {lesson.status}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="opacity-0 group-hover:opacity-100"
                            onClick={() => handleDeleteLesson(lesson.id)}
                          >
                            <Trash2 className="h-3 w-3 text-red-400" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Module Dialog */}
      <Dialog open={moduleDialogOpen} onOpenChange={setModuleDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Module</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={moduleForm.title}
                onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
                placeholder="e.g. Basic Strokes"
              />
            </div>
            <div>
              <Label>Description (optional)</Label>
              <Textarea
                value={moduleForm.description}
                onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModuleDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateModule} disabled={moduleForm.title.length < 3}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Lesson Dialog */}
      <Dialog open={lessonDialogOpen} onOpenChange={setLessonDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Lesson</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={lessonForm.title}
                onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                placeholder="e.g. Horizontal and Vertical Strokes"
              />
            </div>
            <div>
              <Label>Objective (optional)</Label>
              <Textarea
                value={lessonForm.objective}
                onChange={(e) => setLessonForm({ ...lessonForm, objective: e.target.value })}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLessonDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateLesson} disabled={lessonForm.title.length < 3}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Generate Dialog */}
      <AiGenerateDialog
        open={aiDialogOpen}
        onOpenChange={setAiDialogOpen}
        type={aiType}
        context={course?.title}
        onSaved={fetchCourse}
      />
    </div>
  )
}
