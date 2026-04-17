"use client"

import { useState } from "react"
import { Sparkles, Copy, Check, Loader2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { toast } from "sonner"
import { adminApi } from "@/lib/api-client"

interface AiGenerateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: "course" | "module" | "lesson"
  context?: string
  /** For lesson save: which module to create lesson in */
  moduleId?: string
  /** For lesson save: add blocks to existing lesson */
  lessonId?: string
  /** Called after successful save */
  onSaved?: () => void
}

export function AiGenerateDialog({
  open,
  onOpenChange,
  type,
  context,
  moduleId,
  lessonId,
  onSaved,
}: AiGenerateDialogProps) {
  const [topic, setTopic] = useState("")
  const [level, setLevel] = useState("beginner")
  const [language, setLanguage] = useState("vi-zh")
  const [objective, setObjective] = useState("")
  const [markdown, setMarkdown] = useState("")
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)

  const labels = {
    course: { title: "Generate Course Outline", topicLabel: "Course topic", topicPlaceholder: "e.g. Basic Chinese for Vietnamese speakers" },
    module: { title: "Generate Module Content", topicLabel: "Module topic", topicPlaceholder: "e.g. Numbers and counting" },
    lesson: { title: "Generate Lesson Content", topicLabel: "Lesson topic", topicPlaceholder: "e.g. Numbers 1-10 with stroke order" },
  }
  const label = labels[type]

  async function handleGenerate() {
    if (!topic.trim()) return
    setGenerating(true)
    setMarkdown("")
    try {
      const res = await adminApi.aiGenerate({
        type,
        topic: topic.trim(),
        level,
        language,
        context: context ?? "",
        objective,
      })
      setMarkdown(res.data.markdown)
    } catch (e: any) {
      toast.error(e.message ?? "Generation failed. Check your AI settings.")
    } finally {
      setGenerating(false)
    }
  }

  async function handleSave() {
    setSaving(true)
    try {
      const saveType = type === "module" ? "course" : type
      await adminApi.aiSave({
        type: saveType,
        markdown,
        level,
        language,
        moduleId,
        lessonId,
      })
      toast.success(
        type === "course"
          ? "Course created with modules and lessons!"
          : type === "module"
            ? "Module content saved!"
            : "Lesson content saved with blocks and quiz!",
      )
      onSaved?.()
      handleClose()
    } catch (e: any) {
      toast.error(e.message ?? "Failed to save")
    } finally {
      setSaving(false)
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(markdown)
    setCopied(true)
    toast.success("Copied to clipboard")
    setTimeout(() => setCopied(false), 2000)
  }

  function handleClose() {
    onOpenChange(false)
    setTopic("")
    setObjective("")
    setMarkdown("")
  }

  const canSave =
    (type === "course" || type === "module") ||
    (type === "lesson" && (moduleId || lessonId))

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            {label.title}
          </DialogTitle>
        </DialogHeader>

        {!markdown ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>{label.topicLabel}</Label>
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={label.topicPlaceholder}
                autoFocus
              />
            </div>

            {(type === "course" || type === "module") && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Level</Label>
                  <Select value={level} onValueChange={setLevel}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Language pair</Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vi-zh">Vietnamese → Chinese</SelectItem>
                      <SelectItem value="en-zh">English → Chinese</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {type === "lesson" && (
              <div className="space-y-1.5">
                <Label>Learning objective</Label>
                <Input
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="e.g. Learn to write and recognize numbers 1-10"
                />
              </div>
            )}

            {context && (
              <div className="text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
                Context: {context}
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>Cancel</Button>
              <Button
                onClick={handleGenerate}
                disabled={generating || !topic.trim()}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                {generating ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...</>
                ) : (
                  <><Sparkles className="h-4 w-4 mr-2" /> Generate</>
                )}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-500">Review the generated content, then save or copy</p>
              <Button variant="outline" size="sm" onClick={handleCopy}>
                {copied ? <Check className="h-3.5 w-3.5 mr-1.5" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto border rounded-xl bg-white">
              <pre className="p-4 text-sm whitespace-pre-wrap font-mono leading-relaxed text-gray-700">
                {markdown}
              </pre>
            </div>

            <DialogFooter className="mt-4">
              <Button variant="outline" onClick={() => setMarkdown("")}>
                Regenerate
              </Button>
              {canSave && (
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {saving ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</>
                  ) : (
                    <><Save className="h-4 w-4 mr-2" /> Save to Course</>
                  )}
                </Button>
              )}
              <Button variant="outline" onClick={handleClose}>Close</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
