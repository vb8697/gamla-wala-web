import { NextResponse, type NextRequest } from "next/server";

const SAFE_LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export function parseAdminAuthReturn(request: NextRequest): { origin: string; next: string } | null {
  const raw = request.cookies.get("gw_admin_auth_return")?.value;
  if (!raw) return null;

  try {
    const parsed = JSON.parse(decodeURIComponent(raw));
    if (
      typeof parsed?.origin === "string" &&
      SAFE_LOCAL_ORIGIN.test(parsed.origin) &&
      parsed.origin !== request.nextUrl.origin
    ) {
      const next =
        typeof parsed.next === "string" && parsed.next.startsWith("/") && !parsed.next.startsWith("//")
          ? parsed.next
          : "/";
      return { origin: parsed.origin, next };
    }
  } catch {
    // Ignore malformed cookie
  }
  return null;
}

export function redirectBackToAdmin(request: NextRequest): NextResponse | null {
  const target = parseAdminAuthReturn(request);
  if (!target) return null;

  const destination = new URL("/auth/callback", target.origin);
  request.nextUrl.searchParams.forEach((value, key) => {
    destination.searchParams.set(key, value);
  });
  if (!destination.searchParams.has("next")) {
    destination.searchParams.set("next", target.next);
  }

  const response = NextResponse.redirect(destination);
  response.cookies.set("gw_admin_auth_return", "", { path: "/", maxAge: 0 });
  return response;
}
