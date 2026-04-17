const BASE = "/api/v1"

interface ApiResponse<T> {
  success: boolean
  data: T
  meta?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  error?: {
    code: string
    message: string
    details?: unknown
  }
}

class ApiError extends Error {
  code: string
  status: number
  details?: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
    this.details = details
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<ApiResponse<T>> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  })

  const json = await res.json()

  if (!json.success) {
    throw new ApiError(
      res.status,
      json.error?.code ?? "UNKNOWN",
      json.error?.message ?? "Unknown error",
      json.error?.details,
    )
  }

  return json
}

// ─── Admin: Courses ──────────────────────────────────────────

export const authApi = {
  preferences: {
    get: () => fetch("/api/auth/preferences").then((r) => r.json()),
    update: (data: any) =>
      fetch("/api/auth/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
  },
}

export const adminApi = {
  analytics: () => request<any>("/admin/analytics"),

  aiGenerate: (data: { type: string; topic: string; level?: string; language?: string; context?: string; objective?: string }) =>
    request<{ markdown: string }>("/admin/ai-generate", { method: "POST", body: JSON.stringify(data) }),

  aiSave: (data: { type: string; markdown: string; level?: string; language?: string; moduleId?: string; lessonId?: string }) =>
    request<any>("/admin/ai-generate/save", { method: "POST", body: JSON.stringify(data) }),

  courses: {
    list: (params?: Record<string, string>) => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : ""
      return request<any[]>(`/admin/courses${qs}`)
    },
    get: (id: string) => request<any>(`/admin/courses/${id}`),
    create: (data: any) => request<any>("/admin/courses", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/admin/courses/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    updateStatus: (id: string, status: string) =>
      request<any>(`/admin/courses/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    delete: (id: string) => request<any>(`/admin/courses/${id}`, { method: "DELETE" }),
  },

  modules: {
    list: (courseId: string) => request<any[]>(`/admin/courses/${courseId}/modules`),
    get: (id: string) => request<any>(`/admin/modules/${id}`),
    create: (courseId: string, data: any) =>
      request<any>(`/admin/courses/${courseId}/modules`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/admin/modules/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    updateStatus: (id: string, status: string) =>
      request<any>(`/admin/modules/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    delete: (id: string) => request<any>(`/admin/modules/${id}`, { method: "DELETE" }),
  },

  lessons: {
    list: (moduleId: string) => request<any[]>(`/admin/modules/${moduleId}/lessons`),
    get: (id: string) => request<any>(`/admin/lessons/${id}`),
    create: (moduleId: string, data: any) =>
      request<any>(`/admin/modules/${moduleId}/lessons`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/admin/lessons/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    updateStatus: (id: string, status: string) =>
      request<any>(`/admin/lessons/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    delete: (id: string) => request<any>(`/admin/lessons/${id}`, { method: "DELETE" }),
  },

  blocks: {
    list: (lessonId: string) => request<any[]>(`/admin/lessons/${lessonId}/blocks`),
    get: (id: string) => request<any>(`/admin/blocks/${id}`),
    create: (lessonId: string, data: any) =>
      request<any>(`/admin/lessons/${lessonId}/blocks`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/admin/blocks/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    reorder: (lessonId: string, blockIds: string[]) =>
      request<any>(`/admin/lessons/${lessonId}/blocks/reorder`, { method: "PATCH", body: JSON.stringify({ blockIds }) }),
    delete: (id: string) => request<any>(`/admin/blocks/${id}`, { method: "DELETE" }),
  },

  questions: {
    create: (blockId: string, data: any) =>
      request<any>(`/admin/blocks/${blockId}/questions`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/admin/questions/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/admin/questions/${id}`, { method: "DELETE" }),
  },
}

// ─── Learner API ─────────────────────────────────────────────

export const learnApi = {
  courses: {
    list: (params?: Record<string, string>) => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : ""
      return request<any[]>(`/learn/courses${qs}`)
    },
    get: (id: string) => request<any>(`/learn/courses/${id}`),
    progress: (id: string) => request<any>(`/learn/courses/${id}/progress`),
  },

  enrollments: {
    list: () => request<any[]>("/learn/enrollments"),
    create: (courseId: string) =>
      request<any>("/learn/enrollments", { method: "POST", body: JSON.stringify({ courseId }) }),
  },

  lessons: {
    get: (id: string) => request<any>(`/learn/lessons/${id}`),
    saveProgress: (id: string, lastBlockOrder: number) =>
      request<any>(`/learn/lessons/${id}/progress`, { method: "PATCH", body: JSON.stringify({ lastBlockOrder }) }),
    submit: (id: string, answers: { questionId: string; selectedOptionId: string }[]) =>
      request<any>(`/learn/lessons/${id}/submit`, { method: "POST", body: JSON.stringify({ answers }) }),
  },
}

export { ApiError }
