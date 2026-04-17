"use client"

import type React from "react"
import { useState, useRef } from "react"
import Link from "next/link"
import { z } from "zod"
import {
  Search, Volume2, VolumeX, BookOpen, GraduationCap, Zap, Pen,
  BarChart3, Globe, ArrowRight, ChevronRight, Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import HanziWriterComponent from "@/components/hanzi-writer-component"
import CharacterComparison from "@/components/character-comparison"
import { useSpeech } from "@/hooks/use-speech"
import { UserMenu } from "@/components/user-menu"

const ChineseCharacterSchema = z.object({
  characters: z.array(
    z.object({
      character: z.string(),
      pinyin: z.string(),
      meaning: z.string(),
      strokeCount: z.number(),
      radicals: z.string(),
      difficulty: z.enum(["beginner", "intermediate", "advanced"]),
    }),
  ),
})

type ChineseCharacterData = z.infer<typeof ChineseCharacterSchema>

const DIFFICULTY_STYLES: Record<string, string> = {
  beginner: "bg-emerald-50 text-emerald-700 border-emerald-200",
  intermediate: "bg-amber-50 text-amber-700 border-amber-200",
  advanced: "bg-rose-50 text-rose-700 border-rose-200",
}

export default function HomePage() {
  const [inputWord, setInputWord] = useState("")
  const [results, setResults] = useState<ChineseCharacterData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedCharacter, setSelectedCharacter] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"individual" | "comparison">("individual")

  const animationRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const { speakChinese, stop, isSpeaking, isSupported } = useSpeech()

  const scrollToAnimation = () => {
    animationRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
  }

  const handleCharacterSelect = (character: string) => {
    setSelectedCharacter(character)
    setViewMode("individual")
    setError(null)
    setTimeout(scrollToAnimation, 100)
  }

  const generateChineseCharacters = async () => {
    if (!inputWord.trim()) return
    setIsLoading(true)
    setError(null)
    setResults(null)
    setSelectedCharacter(null)

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: inputWord }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to generate characters")
      }
      const result = await res.json()
      if (result.error) throw new Error(result.error)
      setResults(result)
      if (result.characters.length > 0) {
        setSelectedCharacter(result.characters[0].character)
      }
    } catch (err: any) {
      setError(err.message || "An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    generateChineseCharacters()
  }

  return (
    <div className="min-h-screen bg-white">
      {/* ─── Navbar ──────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-lg">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">字</span>
            </div>
            <span className="font-bold text-xl tracking-tight">HanziWriter</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link href="/learn" className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors">
              Courses
            </Link>
            <Link href="/learn/my-courses" className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors">
              My Learning
            </Link>
            <Link href="/admin" className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors">
              Admin
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant="outline"
              className="hidden sm:flex"
              onClick={() => searchRef.current?.scrollIntoView({ behavior: "smooth" })}
            >
              <Search className="h-4 w-4 mr-1.5" />
              Try it
            </Button>
            <UserMenu />
          </div>
        </div>
      </header>

      {/* ─── Hero ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-sky-50" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(99,102,241,0.08),transparent_50%)]" />

        <div className="relative max-w-6xl mx-auto px-4 pt-20 pb-16 sm:pt-28 sm:pb-24">
          <div className="max-w-3xl mx-auto text-center">
            <Badge variant="outline" className="mb-6 px-4 py-1.5 text-sm font-medium border-indigo-200 text-indigo-700 bg-indigo-50">
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              AI-Powered Chinese Learning
            </Badge>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-[1.1]">
              Master Chinese Characters{" "}
              <span className="text-indigo-600">Stroke by Stroke</span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-gray-500 leading-relaxed max-w-2xl mx-auto">
              Enter any word in Vietnamese, English, or Chinese. Our AI instantly breaks it down into individual characters with pinyin, meaning, and professional stroke-order animations.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-indigo-600 hover:bg-indigo-700 text-base px-8 h-12"
                onClick={() => searchRef.current?.scrollIntoView({ behavior: "smooth" })}
              >
                Start Learning
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
              <Link href="/learn">
                <Button size="lg" variant="outline" className="text-base px-8 h-12 w-full sm:w-auto">
                  Browse Courses
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-gray-400">
              <span className="flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-amber-500" /> Real-time AI analysis
              </span>
              <span className="flex items-center gap-1.5">
                <Pen className="h-4 w-4 text-indigo-500" /> Accurate stroke data
              </span>
              <span className="flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-emerald-500" /> Vietnamese &amp; English support
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Features ────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 bg-gray-50/50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Everything you need to learn Hanzi</h2>
            <p className="mt-3 text-gray-500 max-w-xl mx-auto">
              From AI-powered character analysis to structured courses with quizzes and progress tracking.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Sparkles,
                title: "AI Character Analysis",
                desc: "Enter any word and get instant breakdown into individual characters with pinyin, meaning, and stroke count.",
                color: "text-indigo-600 bg-indigo-50",
              },
              {
                icon: Pen,
                title: "Stroke Animations",
                desc: "Professional stroke-order animations powered by HanziWriter with play, pause, and step-through controls.",
                color: "text-emerald-600 bg-emerald-50",
              },
              {
                icon: Volume2,
                title: "Pronunciation",
                desc: "Native Chinese text-to-speech for every character. Learn correct pronunciation as you study.",
                color: "text-sky-600 bg-sky-50",
              },
              {
                icon: BookOpen,
                title: "Structured Courses",
                desc: "Admin-created courses with modules, lessons, vocabulary blocks, and interactive quizzes.",
                color: "text-amber-600 bg-amber-50",
              },
              {
                icon: GraduationCap,
                title: "Progress Tracking",
                desc: "Track your learning progress, resume where you left off, and see your best scores.",
                color: "text-rose-600 bg-rose-50",
              },
              {
                icon: BarChart3,
                title: "Quiz & Scoring",
                desc: "Multiple choice quizzes with auto-grading, pass/fail logic, and retry support.",
                color: "text-violet-600 bg-violet-50",
              },
            ].map((feature) => (
              <Card key={feature.title} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${feature.color} mb-4`}>
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Search Section ──────────────────────────────────── */}
      <section ref={searchRef} className="py-16 sm:py-20 scroll-mt-20">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Try it now</h2>
            <p className="mt-2 text-gray-500">Enter a word in Vietnamese, English, or Chinese</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={inputWord}
                  onChange={(e) => setInputWord(e.target.value)}
                  placeholder="e.g. xin chào, hello, 你好, 学习..."
                  className="w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-base bg-white shadow-sm"
                  disabled={isLoading}
                />
              </div>
              <Button
                type="submit"
                disabled={isLoading || !inputWord.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 px-6 h-[50px] text-base shrink-0"
              >
                {isLoading ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2 hidden sm:block" />
                    Analyze
                  </>
                )}
              </Button>
            </div>
          </form>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600 text-center">
              {error}
            </div>
          )}

          {isLoading && (
            <div className="mt-12 text-center">
              <div className="inline-flex items-center gap-3 text-indigo-600">
                <div className="h-6 w-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <span className="font-medium">Analyzing characters...</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ─── Results ─────────────────────────────────────────── */}
      {results && results.characters.length > 0 && (
        <section className="pb-16 sm:pb-20">
          <div className="max-w-6xl mx-auto px-4">
            {/* Result Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Results for &ldquo;{inputWord}&rdquo;
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {results.characters.length} character{results.characters.length > 1 ? "s" : ""} found
                </p>
              </div>

              <div className="flex items-center gap-3">
                {isSupported && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (isSpeaking) { stop() } else {
                        speakChinese(results.characters.map((c) => c.character).join(""))
                      }
                    }}
                  >
                    {isSpeaking ? <VolumeX className="h-4 w-4 mr-1.5" /> : <Volume2 className="h-4 w-4 mr-1.5" />}
                    {isSpeaking ? "Stop" : "Listen"}
                  </Button>
                )}

                {results.characters.length > 1 && (
                  <div className="flex bg-gray-100 rounded-lg p-0.5">
                    <button
                      onClick={() => setViewMode("individual")}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                        viewMode === "individual" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
                      }`}
                    >
                      Individual
                    </button>
                    <button
                      onClick={() => setViewMode("comparison")}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                        viewMode === "comparison" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
                      }`}
                    >
                      Compare
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Animation */}
            {selectedCharacter && viewMode === "individual" && (
              <div ref={animationRef} className="mb-10">
                <Card className="border-0 shadow-lg bg-gradient-to-br from-indigo-50/50 to-white">
                  <CardContent className="pt-8 pb-8">
                    {selectedCharacter.length === 1 ? (
                      <div className="flex justify-center">
                        <HanziWriterComponent
                          character={selectedCharacter}
                          pinyin={results.characters.find((c) => c.character === selectedCharacter)?.pinyin}
                        />
                      </div>
                    ) : (
                      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {selectedCharacter.split("").map((char, i) => {
                          if (!/[\u4e00-\u9fff]/.test(char)) return null
                          return (
                            <div key={i} className="flex justify-center">
                              <HanziWriterComponent character={char} size={200} />
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Comparison */}
            {viewMode === "comparison" && (
              <div className="mb-10">
                <CharacterComparison characters={results.characters.map((c) => c.character)} />
              </div>
            )}

            {/* Character Cards Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.characters.map((char, index) => {
                const isValid = /[\u4e00-\u9fff]/.test(char.character) && char.character.length === 1
                const isSelected = selectedCharacter === char.character
                return (
                  <Card
                    key={index}
                    onClick={() => handleCharacterSelect(char.character)}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                      isSelected ? "ring-2 ring-indigo-500 shadow-md" : "hover:border-indigo-200"
                    } ${!isValid ? "opacity-60" : ""}`}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="text-4xl sm:text-5xl font-bold text-gray-900">{char.character}</span>
                            {isSupported && isValid && (
                              <button
                                onClick={(e) => { e.stopPropagation(); isSpeaking ? stop() : speakChinese(char.character) }}
                                className="p-2 rounded-lg bg-gray-100 hover:bg-indigo-100 text-gray-500 hover:text-indigo-600 transition-colors"
                              >
                                <Volume2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                          <p className="text-lg text-indigo-600 font-medium mt-1">{char.pinyin}</p>
                        </div>
                        <Badge variant="outline" className={`text-xs ${DIFFICULTY_STYLES[char.difficulty]}`}>
                          {char.difficulty}
                        </Badge>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Meaning</p>
                          <p className="text-sm text-gray-700 mt-0.5">{char.meaning}</p>
                        </div>
                        <div className="flex gap-6">
                          <div>
                            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Strokes</p>
                            <p className="text-sm text-gray-700 mt-0.5">{char.strokeCount}</p>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Radicals</p>
                            <p className="text-sm text-gray-700 mt-0.5 truncate">{char.radicals}</p>
                          </div>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="mt-4 pt-3 border-t border-indigo-100">
                          <p className="text-xs text-indigo-600 font-medium flex items-center gap-1">
                            <Pen className="h-3 w-3" /> Viewing animation above
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ─── CTA Section ─────────────────────────────────────── */}
      {!results && (
        <section className="py-16 sm:py-20 bg-indigo-600">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Ready for structured learning?
            </h2>
            <p className="mt-3 text-indigo-200 text-lg">
              Browse our curated courses with lessons, quizzes, and progress tracking.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/learn">
                <Button size="lg" className="bg-white text-indigo-600 hover:bg-indigo-50 text-base px-8 h-12 w-full sm:w-auto">
                  Browse Courses
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="border-indigo-300 text-white hover:bg-indigo-500 text-base px-8 h-12 w-full sm:w-auto">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ─── Footer ──────────────────────────────────────────── */}
      <footer className="border-t bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                  <span className="text-white font-bold">字</span>
                </div>
                <span className="font-bold text-lg">HanziWriter</span>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">
                AI-powered Chinese character learning platform with professional stroke-order animations.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li><Link href="/learn" className="hover:text-gray-900 transition-colors">Browse Courses</Link></li>
                <li><Link href="/learn/my-courses" className="hover:text-gray-900 transition-colors">My Learning</Link></li>
                <li><button onClick={() => searchRef.current?.scrollIntoView({ behavior: "smooth" })} className="hover:text-gray-900 transition-colors">Character Search</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Platform</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li><Link href="/admin" className="hover:text-gray-900 transition-colors">Admin Panel</Link></li>
                <li><Link href="/admin/analytics" className="hover:text-gray-900 transition-colors">Analytics</Link></li>
                <li><Link href="/login" className="hover:text-gray-900 transition-colors">Sign In</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Resources</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li><span>Vietnamese &amp; English</span></li>
                <li><span>Powered by Gemini AI</span></li>
                <li><span>HanziWriter Library</span></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-xs text-gray-400">
              &copy; {new Date().getFullYear()} HanziWriter. Built with Next.js, Supabase, and Gemini AI.
            </p>
            <p className="text-xs text-gray-400">
              Stroke data by{" "}
              <a href="https://hanziwriter.org" className="text-indigo-500 hover:underline" target="_blank" rel="noopener noreferrer">
                hanziwriter.org
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
