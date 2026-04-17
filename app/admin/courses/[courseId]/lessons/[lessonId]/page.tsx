"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft, Plus, Trash2, Save, Send, RotateCcw, Archive,
  BookOpen, MessageSquare, HelpCircle, Type, GripVertical, ChevronDown, Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { BlockContentEditor } from "@/components/admin/block-content-editor"
import { adminApi, ApiError } from "@/lib/api-client"
import { AiGenerateDialog } from "@/components/admin/ai-generate-dialog"
import { LessonBuilderSkeleton } from "@/components/skeletons"

const BLOCK_ICONS: Record<string, any> = {
  vocabulary: BookOpen,
  sentence: MessageSquare,
  quiz: HelpCircle,
  explanation: Type,
}

const BLOCK_COLORS: Record<string, string> = {
  vocabulary: "border-l-blue-500",
  sentence: "border-l-green-500",
  quiz: "border-l-purple-500",
  explanation: "border-l-orange-500",
}

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700",
  review: "bg-yellow-100 text-yellow-700",
  published: "bg-green-100 text-green-700",
  archived: "bg-red-100 text-red-700",
}

export default function LessonBuilderPage() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>()
  const router = useRouter()
  const [lesson, setLesson] = useState<any>(null)
  const [blocks, setBlocks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Block creation
  const [blockDialogOpen, setBlockDialogOpen] = useState(false)
  const [blockType, setBlockType] = useState<string>("vocabulary")
  const [blockContent, setBlockContent] = useState<any>({ characters: [] })

  // Quiz question creation
  const [quizDialogOpen, setQuizDialogOpen] = useState(false)
  const [quizBlockId, setQuizBlockId] = useState("")
  const [aiDialogOpen, setAiDialogOpen] = useState(false)
  const [quizForm, setQuizForm] = useState({
    type: "multiple_choice",
    prompt: "",
    hint: "",
    points: 1,
    options: [
      { label: "", isCorrect: true },
      { label: "", isCorrect: false },
      { label: "", isCorrect: false },
      { label: "", isCorrect: false },
    ],
  })

  const fetchLesson = useCallback(async () => {
    try {
      const res = await adminApi.lessons.get(lessonId)
      setLesson(res.data)
      setBlocks(res.data.blocks ?? [])
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load lesson")
    } finally {
      setLoading(false)
    }
  }, [lessonId])

  useEffect(() => { fetchLesson() }, [fetchLesson])

  async function handleStatusChange(newStatus: string) {
    try {
      await adminApi.lessons.updateStatus(lessonId, newStatus)
      fetchLesson()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to update status")
    }
  }

  async function handleAddBlock() {
    try {
      const content = blockType === "quiz" ? { description: "Quiz section" } : blockContent
      await adminApi.blocks.create(lessonId, { type: blockType, content })
      setBlockDialogOpen(false)
      resetBlockForm("vocabulary")
      fetchLesson()
      toast.success("Block added")
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to add block")
    }
  }

  function resetBlockForm(type: string) {
    setBlockType(type)
    if (type === "vocabulary") setBlockContent({ characters: [] })
    else if (type === "sentence") setBlockContent({ sentences: [] })
    else if (type === "explanation") setBlockContent({ text: "" })
    else setBlockContent({})
  }

  async function handleDeleteBlock(blockId: string) {
    if (!confirm("Delete this block?")) return
    try {
      await adminApi.blocks.delete(blockId)
      fetchLesson()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to delete block")
    }
  }

  async function handleAddQuestion() {
    try {
      const data = {
        ...quizForm,
        options: quizForm.options.filter((o) => o.label.trim()),
      }
      await adminApi.questions.create(quizBlockId, data)
      setQuizDialogOpen(false)
      resetQuizForm()
      fetchLesson()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to add question")
    }
  }

  async function handleDeleteQuestion(id: string) {
    if (!confirm("Delete this question?")) return
    try {
      await adminApi.questions.delete(id)
      fetchLesson()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Failed to delete")
    }
  }

  function resetQuizForm() {
    setQuizForm({
      type: "multiple_choice",
      prompt: "",
      hint: "",
      points: 1,
      options: [
        { label: "", isCorrect: true },
        { label: "", isCorrect: false },
        { label: "", isCorrect: false },
        { label: "", isCorrect: false },
      ],
    })
  }

  function updateOption(index: number, field: string, value: any) {
    setQuizForm((prev) => {
      const options = [...prev.options]
      options[index] = { ...options[index], [field]: value }
      // if setting isCorrect, ensure only one is correct for multiple_choice
      if (field === "isCorrect" && value && prev.type === "multiple_choice") {
        options.forEach((o, i) => { if (i !== index) o.isCorrect = false })
      }
      return { ...prev, options }
    })
  }

  if (loading) return <LessonBuilderSkeleton />
  if (error) return <div className="text-center py-12 text-red-500">{error}</div>
  if (!lesson) return null

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl px-1 sm:px-0">
      {/* Header */}
      <div className="flex items-start gap-2 sm:gap-4">
        <Button variant="ghost" size="sm" className="shrink-0" onClick={() => router.push(`/admin/courses/${courseId}`)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold truncate">{lesson.title}</h1>
            <Badge className={STATUS_COLORS[lesson.status]}>{lesson.status}</Badge>
          </div>
          {lesson.objective && <p className="text-gray-500 text-sm mt-1">{lesson.objective}</p>}
          <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
            <span>Passing score: {lesson.passingScore}%</span>
            <span>{blocks.length} blocks</span>
          </div>
        </div>
      </div>

      {/* Status Actions */}
      <div className="flex flex-wrap gap-2">
        {lesson.status === "draft" && (
          <>
            <Button size="sm" variant="outline" onClick={() => handleStatusChange("review")}>
              <Send className="h-4 w-4 mr-1" /> Submit for Review
            </Button>
            <Button size="sm" variant="outline" onClick={() => handleStatusChange("archived")}>
              <Archive className="h-4 w-4 mr-1" /> Archive
            </Button>
          </>
        )}
        {lesson.status === "review" && (
          <>
            <Button size="sm" onClick={() => handleStatusChange("published")}>
              <Send className="h-4 w-4 mr-1" /> Publish
            </Button>
            <Button size="sm" variant="outline" onClick={() => handleStatusChange("draft")}>
              <RotateCcw className="h-4 w-4 mr-1" /> Back to Draft
            </Button>
          </>
        )}
        {lesson.status === "published" && (
          <Button size="sm" variant="outline" onClick={() => handleStatusChange("archived")}>
            <Archive className="h-4 w-4 mr-1" /> Archive
          </Button>
        )}
        {lesson.status === "archived" && (
          <Button size="sm" variant="outline" onClick={() => handleStatusChange("draft")}>
            <RotateCcw className="h-4 w-4 mr-1" /> Restore to Draft
          </Button>
        )}
      </div>

      <Separator />

      {/* Content Blocks */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Content Blocks</h2>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setAiDialogOpen(true)}>
            <Sparkles className="h-4 w-4 mr-1" /> AI Generate
          </Button>
          <Button size="sm" onClick={() => setBlockDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add Block
          </Button>
        </div>
      </div>

      {blocks.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-gray-400">
            No content blocks yet. Add vocabulary, sentences, explanations, or quiz blocks.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {blocks.map((block, idx) => {
            const Icon = BLOCK_ICONS[block.type] ?? Type
            return (
              <Card key={block.id} className={`border-l-4 ${BLOCK_COLORS[block.type]}`}>
                <CardHeader className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <GripVertical className="h-4 w-4 text-gray-300 cursor-grab" />
                    <Icon className="h-4 w-4 text-gray-500" />
                    <span className="text-xs font-mono text-gray-400">#{idx + 1}</span>
                    <CardTitle className="text-sm font-medium capitalize flex-1">
                      {block.type}
                    </CardTitle>
                    {block.type === "quiz" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => { setQuizBlockId(block.id); setQuizDialogOpen(true) }}
                      >
                        <Plus className="h-3 w-3 mr-1" /> Question
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteBlock(block.id)}>
                      <Trash2 className="h-3 w-3 text-red-400" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="pt-0 pb-3 px-4">
                  {/* Block content preview */}
                  {block.type !== "quiz" && (
                    <pre className="text-xs bg-gray-50 rounded p-2 overflow-x-auto max-h-32">
                      {JSON.stringify(block.content, null, 2)}
                    </pre>
                  )}

                  {/* Quiz questions */}
                  {block.type === "quiz" && block.questions?.length > 0 && (
                    <div className="space-y-2">
                      {block.questions.map((q: any, qIdx: number) => (
                        <div key={q.id} className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-start gap-2">
                            <span className="text-xs font-mono text-gray-400">Q{qIdx + 1}</span>
                            <div className="flex-1">
                              <p className="text-sm font-medium">{q.prompt}</p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {q.options?.map((opt: any) => (
                                  <Badge
                                    key={opt.id}
                                    variant={opt.isCorrect ? "default" : "outline"}
                                    className="text-xs"
                                  >
                                    {opt.label} {opt.isCorrect && "✓"}
                                  </Badge>
                                ))}
                              </div>
                              <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                                <span>{q.type}</span>
                                <span>{q.points} pts</span>
                              </div>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => handleDeleteQuestion(q.id)}>
                              <Trash2 className="h-3 w-3 text-red-400" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {block.type === "quiz" && (!block.questions || block.questions.length === 0) && (
                    <p className="text-sm text-gray-400">No questions yet. Add questions to this quiz block.</p>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Add Block Dialog */}
      <Dialog open={blockDialogOpen} onOpenChange={setBlockDialogOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Add Content Block</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Block Type</Label>
              <Select value={blockType} onValueChange={(v) => resetBlockForm(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vocabulary">Vocabulary</SelectItem>
                  <SelectItem value="sentence">Sentence</SelectItem>
                  <SelectItem value="explanation">Explanation</SelectItem>
                  <SelectItem value="quiz">Quiz</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <BlockContentEditor type={blockType} value={blockContent} onChange={setBlockContent} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBlockDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddBlock}>Add Block</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Quiz Question Dialog */}
      <Dialog open={quizDialogOpen} onOpenChange={setQuizDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Add Quiz Question</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Question Type</Label>
              <Select value={quizForm.type} onValueChange={(v) => setQuizForm({ ...quizForm, type: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                  <SelectItem value="stroke_order">Stroke Order</SelectItem>
                  <SelectItem value="pinyin_match">Pinyin Match</SelectItem>
                  <SelectItem value="meaning_match">Meaning Match</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Question Prompt</Label>
              <Input
                value={quizForm.prompt}
                onChange={(e) => setQuizForm({ ...quizForm, prompt: e.target.value })}
                placeholder="e.g. What is the meaning of 大?"
              />
            </div>
            <div>
              <Label>Hint (optional)</Label>
              <Input
                value={quizForm.hint}
                onChange={(e) => setQuizForm({ ...quizForm, hint: e.target.value })}
                placeholder="e.g. Think about size"
              />
            </div>
            <div>
              <Label>Options</Label>
              <div className="space-y-2 mt-1">
                {quizForm.options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      value={opt.label}
                      onChange={(e) => updateOption(idx, "label", e.target.value)}
                      placeholder={`Option ${idx + 1}`}
                      className="flex-1"
                    />
                    <div className="flex items-center gap-1">
                      <Switch
                        checked={opt.isCorrect}
                        onCheckedChange={(v) => updateOption(idx, "isCorrect", v)}
                      />
                      <span className="text-xs text-gray-400 w-14">{opt.isCorrect ? "Correct" : ""}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setQuizDialogOpen(false); resetQuizForm() }}>
              Cancel
            </Button>
            <Button
              onClick={handleAddQuestion}
              disabled={!quizForm.prompt || quizForm.options.filter((o) => o.label.trim()).length < 2}
            >
              Add Question
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Generate Dialog */}
      <AiGenerateDialog
        open={aiDialogOpen}
        onOpenChange={setAiDialogOpen}
        type="lesson"
        context={`Lesson: ${lesson?.title} | Objective: ${lesson?.objective ?? ""}`}
        lessonId={lessonId}
        onSaved={fetchLesson}
      />
    </div>
  )
}
