import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const runtime = "edge";

// Public pages (no auth required)
const PUBLIC_ROUTES = new Set([
  "/",  // ✅ Added: Home page is public
  "/auth/login",
  "/auth/signup",
  "/auth/pending-approval",
  "/about",  // You can add more public routes later
]);

// Static paths to ignore
const STATIC_PREFIXES = [
  "/_next/",
  "/static/",
  "/favicon.ico",
  "/robots.txt",
  "/images/",
];

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip static files
  for (const prefix of STATIC_PREFIXES) {
    if (pathname.startsWith(prefix)) return NextResponse.next();
  }

  // Allow public pages
  if (PUBLIC_ROUTES.has(pathname)) return NextResponse.next();

  // Rest of your middleware code remains the same...
  // Read token
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // If token doesn't exist
  if (!token) {
    // API routes get 401
    if (pathname.startsWith("/api/")) {
      return new NextResponse(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "content-type": "application/json" } }
      );
    }

    // UI pages redirect to login
    const loginUrl = new URL("/auth/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Extract important fields
  const isApproved = Boolean((token as any).isApproved);
  const role = (token as any).role;

  // === APPROVAL FLOW ===
  if (pathname.startsWith("/teacher/") && !isApproved) {
    return NextResponse.redirect(new URL("/auth/pending-approval", req.url));
  }

  if (pathname === "/auth/pending-approval" && isApproved) {
    return NextResponse.redirect(new URL("/teacher/dashboard", req.url));
  }

  // === ADMIN PROTECTION ===
  if (pathname.startsWith("/admin") && role !== "admin") {
    return NextResponse.redirect(new URL("/teacher/dashboard", req.url));
  }

  return NextResponse.next();
}

// STATIC matcher (important: must be literal)
export const config = {
  matcher: [
    "/teacher/:path*",
    "/admin/:path*",
    "/auth/pending-approval",
    "/api/users/:path*",
    "/api/admin/:path*",
  ],
};