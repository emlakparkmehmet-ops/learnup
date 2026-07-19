import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyJWT } from "./lib/auth";

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const path = request.nextUrl.pathname;

  // Let public assets and api routes go through (except dashboard specific endpoints if needed)
  if (
    path.startsWith("/_next") ||
    path.startsWith("/api/seed") ||
    path.startsWith("/api/auth/login") ||
    path.startsWith("/api/auth/signup") ||
    path.startsWith("/api/leads") ||
    path === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Define route protections
  const isStudentRoute = path.startsWith("/student");
  const isTeacherRoute = path.startsWith("/teacher");
  const isAdminRoute = path.startsWith("/admin");
  const isLoginRoute = path === "/login";

  if (isStudentRoute || isTeacherRoute || isAdminRoute) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const payload = await verifyJWT(token);
    if (!payload) {
      // Clear invalid cookie and redirect
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete("token");
      return response;
    }

    // Role checks
    const role = payload.role.toUpperCase();
    if (isStudentRoute && role !== "STUDENT") {
      return NextResponse.redirect(new URL(getRoleDashboard(role), request.url));
    }
    if (isTeacherRoute && role !== "TEACHER") {
      return NextResponse.redirect(new URL(getRoleDashboard(role), request.url));
    }
    if (isAdminRoute && role !== "ADMIN") {
      return NextResponse.redirect(new URL(getRoleDashboard(role), request.url));
    }
  }

  if (isLoginRoute && token) {
    const payload = await verifyJWT(token);
    if (payload) {
      const role = payload.role.toUpperCase();
      return NextResponse.redirect(new URL(getRoleDashboard(role), request.url));
    }
  }

  return NextResponse.next();
}

function getRoleDashboard(role: string): string {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "TEACHER":
      return "/teacher";
    case "STUDENT":
      return "/student";
    default:
      return "/login";
  }
}

export const config = {
  matcher: [
    "/student/:path*",
    "/teacher/:path*",
    "/admin/:path*",
    "/login",
  ],
};
