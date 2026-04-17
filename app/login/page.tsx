"use client"

import { useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Eye, EyeOff, Mail, Lock, Sparkles, BookOpen, BarChart3, Pen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/components/auth-provider"

export default function LoginPage() {
  const { signInWithEmail, loading, user } = useAuth()
  const searchParams = useSearchParams()
  const router = useRouter()
  const callbackError = searchParams.get("error")
  const redirect = searchParams.get("redirect")

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  if (user && !loading) {
    router.push(redirect ?? "/")
    return null
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setSubmitting(true)
    const result = await signInWithEmail(email, password)
    if (result.error) setError(result.error)
    else router.push(redirect ?? "/")
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen flex">
      <IllustrationPanel />

      {/* ─── Right: Form Panel ────────────────────────── */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 px-4 py-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex flex-col items-center mb-10">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center">
                <span className="text-white font-bold text-xl">字</span>
              </div>
              <span className="font-bold text-xl tracking-tight">HanziWriter</span>
            </Link>
            <p className="text-sm text-gray-400 mt-2">AI-Powered Chinese Learning</p>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Welcome back</h2>
            <p className="mt-2 text-gray-500">Sign in to continue your learning journey</p>
          </div>

          {/* Error */}
          {(error || callbackError) && (
            <div className="mb-5 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl p-3.5 text-center">
              {error || "Authentication failed. Please try again."}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-11"
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-medium">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 h-11"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-sm font-medium" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-indigo-600 font-semibold hover:text-indigo-700">
              Create account
            </Link>
          </p>

          <p className="mt-8 text-center text-xs text-gray-400">
            By continuing, you agree to learn Chinese characters every day.
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Shared illustration panel ──────────────────────────────

export function IllustrationPanel() {
  return (
    <div className="hidden lg:flex lg:w-1/2 relative bg-indigo-600 overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_50%)]" />
        <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.1),transparent_50%)]" />
      </div>

      <div className="absolute inset-0 overflow-hidden select-none pointer-events-none">
        <span className="absolute top-[8%] left-[10%] text-8xl text-white/[0.07] font-serif">学</span>
        <span className="absolute top-[20%] right-[15%] text-7xl text-white/[0.06] font-serif">写</span>
        <span className="absolute top-[45%] left-[5%] text-9xl text-white/[0.05] font-serif">字</span>
        <span className="absolute top-[35%] right-[8%] text-6xl text-white/[0.08] font-serif">人</span>
        <span className="absolute bottom-[25%] left-[20%] text-7xl text-white/[0.06] font-serif">大</span>
        <span className="absolute bottom-[10%] right-[20%] text-8xl text-white/[0.05] font-serif">好</span>
        <span className="absolute top-[65%] left-[45%] text-6xl text-white/[0.07] font-serif">中</span>
        <span className="absolute top-[12%] left-[50%] text-5xl text-white/[0.06] font-serif">文</span>
      </div>

      <div className="relative z-10 flex flex-col justify-between p-12 w-full">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            <span className="text-white font-bold text-xl">字</span>
          </div>
          <div>
            <span className="text-white font-bold text-xl tracking-tight block">HanziWriter</span>
            <span className="text-indigo-200 text-xs">AI-Powered Chinese Learning</span>
          </div>
        </Link>

        <div className="space-y-6">
          <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight">
            Master Chinese<br />
            Characters with<br />
            <span className="text-indigo-200">AI-Powered</span> Learning
          </h1>
          <p className="text-indigo-200 text-lg max-w-md leading-relaxed">
            Professional stroke animations, structured courses, and intelligent quizzes to accelerate your Chinese learning journey.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {[
              { icon: Pen, label: "Stroke Animations" },
              { icon: BookOpen, label: "Structured Courses" },
              { icon: Sparkles, label: "AI Analysis" },
              { icon: BarChart3, label: "Progress Tracking" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-white/90 text-sm"
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 pt-8">
          <div className="flex -space-x-2">
            {["bg-indigo-300", "bg-sky-300", "bg-emerald-300", "bg-amber-300"].map((bg, i) => (
              <div key={i} className={`h-8 w-8 rounded-full ${bg} border-2 border-indigo-600`} />
            ))}
          </div>
          <p className="text-indigo-200 text-sm">
            Join learners mastering Chinese characters daily
          </p>
        </div>
      </div>
    </div>
  )
}
