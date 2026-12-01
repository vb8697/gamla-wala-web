import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/middleware";

export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Fallback guard: if Supabase OAuth lands on "/" with ?code=..., forward to /auth/callback
  if (pathname === "/" && searchParams.has("code")) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = "/auth/callback";
    return NextResponse.redirect(callbackUrl);
  }

  return await createClient(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.svg, favicon.ico (icons)
     * - images, brand assets, etc.
     */
    "/((?!_next/static|_next/image|auth/callback|favicon.svg|favicon.ico|brand/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|html)$).*)",
  ],
};
