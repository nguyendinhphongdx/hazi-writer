import { NextResponse, type NextRequest } from "next/server"

export function middleware(req: NextRequest) {
  const token = req.cookies.get("hanzi_token")?.value
  const hasAuth = !!token

  const isAdminPath = req.nextUrl.pathname.startsWith("/admin")
  const isAdminApiPath = req.nextUrl.pathname.startsWith("/api/v1/admin")
  const isProtectedLearnApi =
    req.nextUrl.pathname.startsWith("/api/v1/learn/enrollments") ||
    req.nextUrl.pathname.includes("/progress") ||
    req.nextUrl.pathname.includes("/submit")

  if ((isAdminPath || isAdminApiPath || isProtectedLearnApi) && !hasAuth) {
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

    const loginUrl = req.nextUrl.clone()
    loginUrl.pathname = "/login"
    loginUrl.searchParams.set("redirect", req.nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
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
