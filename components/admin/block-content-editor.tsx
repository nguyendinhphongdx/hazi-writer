"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface BlockContentEditorProps {
  type: string
  value: any
  onChange: (value: any) => void
}

export function BlockContentEditor({ type, value, onChange }: BlockContentEditorProps) {
  if (type === "vocabulary") return <VocabularyEditor value={value} onChange={onChange} />
  if (type === "sentence") return <SentenceEditor value={value} onChange={onChange} />
  if (type === "explanation") return <ExplanationEditor value={value} onChange={onChange} />
  if (type === "quiz") return <p className="text-sm text-gray-400">Quiz blocks are configured via questions after creation.</p>
  return null
}

// ─── Vocabulary Editor ───────────────────────────────────────

function VocabularyEditor({ value, onChange }: { value: any; onChange: (v: any) => void }) {
  const chars: { char: string; pinyin: string; meaning: string }[] = value?.characters ?? []

  function updateChar(index: number, field: string, val: string) {
    const updated = [...chars]
    updated[index] = { ...updated[index], [field]: val }
    onChange({ characters: updated })
  }

  function addChar() {
    onChange({ characters: [...chars, { char: "", pinyin: "", meaning: "" }] })
  }

  function removeChar(index: number) {
    onChange({ characters: chars.filter((_, i) => i !== index) })
  }

  return (
    <div className="space-y-3">
      <Label>Characters</Label>
      {chars.map((c, i) => (
        <div key={i} className="flex gap-2 items-start">
          <Input
            value={c.char}
            onChange={(e) => updateChar(i, "char", e.target.value)}
            placeholder="字"
            className="w-16 text-center text-lg"
          />
          <Input
            value={c.pinyin}
            onChange={(e) => updateChar(i, "pinyin", e.target.value)}
            placeholder="pinyin"
            className="w-28"
          />
          <Input
            value={c.meaning}
            onChange={(e) => updateChar(i, "meaning", e.target.value)}
            placeholder="meaning"
            className="flex-1"
          />
          <Button variant="ghost" size="sm" onClick={() => removeChar(i)}>
            <Trash2 className="h-3 w-3 text-red-400" />
          </Button>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={addChar}>
        <Plus className="h-3 w-3 mr-1" /> Add Character
      </Button>
    </div>
  )
}

// ─── Sentence Editor ─────────────────────────────────────────

function SentenceEditor({ value, onChange }: { value: any; onChange: (v: any) => void }) {
  const sentences: { chinese: string; pinyin: string; meaning: string }[] = value?.sentences ?? []

  function updateSentence(index: number, field: string, val: string) {
    const updated = [...sentences]
    updated[index] = { ...updated[index], [field]: val }
    onChange({ sentences: updated })
  }

  function addSentence() {
    onChange({ sentences: [...sentences, { chinese: "", pinyin: "", meaning: "" }] })
  }

  function removeSentence(index: number) {
    onChange({ sentences: sentences.filter((_, i) => i !== index) })
  }

  return (
    <div className="space-y-3">
      <Label>Sentences</Label>
      {sentences.map((s, i) => (
        <div key={i} className="space-y-1 border rounded-lg p-3">
          <div className="flex gap-2">
            <Input
              value={s.chinese}
              onChange={(e) => updateSentence(i, "chinese", e.target.value)}
              placeholder="Chinese sentence"
              className="flex-1"
            />
            <Button variant="ghost" size="sm" onClick={() => removeSentence(i)}>
              <Trash2 className="h-3 w-3 text-red-400" />
            </Button>
          </div>
          <Input
            value={s.pinyin}
            onChange={(e) => updateSentence(i, "pinyin", e.target.value)}
            placeholder="Pinyin"
          />
          <Input
            value={s.meaning}
            onChange={(e) => updateSentence(i, "meaning", e.target.value)}
            placeholder="Vietnamese/English meaning"
          />
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={addSentence}>
        <Plus className="h-3 w-3 mr-1" /> Add Sentence
      </Button>
    </div>
  )
}

// ─── Explanation Editor ──────────────────────────────────────

function ExplanationEditor({ value, onChange }: { value: any; onChange: (v: any) => void }) {
  return (
    <div className="space-y-2">
      <Label>Explanation Text</Label>
      <Textarea
        value={value?.text ?? ""}
        onChange={(e) => onChange({ text: e.target.value })}
        placeholder="Write your explanation here..."
        rows={5}
      />
    </div>
  )
}
