import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function middleware(req: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: req.headers,
    },
  })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    return response
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return req.cookies.getAll()
      },
      setAll(cookiesToSet) {
        for (const cookie of cookiesToSet) {
          response.cookies.set(cookie.name, cookie.value, cookie.options)
        }
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isAdminPath = req.nextUrl.pathname.startsWith("/admin")
  const isAdminApiPath = req.nextUrl.pathname.startsWith("/api/v1/admin")
  const isProtectedLearnApi =
    req.nextUrl.pathname.startsWith("/api/v1/learn/enrollments") ||
    req.nextUrl.pathname.includes("/progress") ||
    req.nextUrl.pathname.includes("/submit")

  if ((isAdminPath || isAdminApiPath || isProtectedLearnApi) && !user) {
    if (isAdminApiPath || isProtectedLearnApi) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication required",
          },
        },
        { status: 401 },
      )
    }

    const redirectUrl = req.nextUrl.clone()
    redirectUrl.pathname = "/"
    redirectUrl.searchParams.set("auth", "required")
    return NextResponse.redirect(redirectUrl)
  }

  return response
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/v1/admin/:path*",
    "/api/v1/learn/enrollments/:path*",
    "/api/v1/learn/lessons/:path*",
    "/api/v1/learn/courses/:path*/progress",
  ],
}