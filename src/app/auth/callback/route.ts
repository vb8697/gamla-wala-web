import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { redirectBackToAdmin } from "@/utils/supabase/admin-auth-return";

function resolvePublicOrigin(request: NextRequest): string {
  const { origin } = new URL(request.url);
  if (process.env.NODE_ENV === "development") {
    return origin;
  }

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0].trim() || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  return origin;
}

function sanitizeNextPath(rawNext: string | null): string {
  if (!rawNext) return "/cart";
  // Only allow safe relative paths within this app
  if (rawNext.startsWith("/") && !rawNext.startsWith("//")) {
    return rawNext;
  }
  return "/cart";
}

export async function GET(request: NextRequest) {
  const adminRedirect = redirectBackToAdmin(request);
  if (adminRedirect) {
    return adminRedirect;
  }

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const oauthError = searchParams.get("error_description") || searchParams.get("error");
  const next = sanitizeNextPath(searchParams.get("next"));
  const publicOrigin = resolvePublicOrigin(request);

  if (oauthError) {
    const loginUrl = new URL("/login", publicOrigin);
    loginUrl.searchParams.set("next", next);
    loginUrl.searchParams.set("auth_error", oauthError);
    return NextResponse.redirect(loginUrl);
  }

  if (code) {
    const destination = new URL(next, publicOrigin);
    const response = NextResponse.redirect(destination);

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bfxktbtobusflbvbiotb.supabase.co",
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_85D2M33SYckSQtlO--tEFQ_VSpxOjGO",
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options as any);
            });
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return response;
    }

    console.error("Supabase code exchange error:", error);
    const loginUrl = new URL("/login", publicOrigin);
    loginUrl.searchParams.set("next", next);
    loginUrl.searchParams.set("auth_error", error.message);
    return NextResponse.redirect(loginUrl);
  }

  const loginUrl = new URL("/login", publicOrigin);
  loginUrl.searchParams.set("next", next);
  loginUrl.searchParams.set("auth_error", "Missing OAuth authorization code.");
  return NextResponse.redirect(loginUrl);
}
