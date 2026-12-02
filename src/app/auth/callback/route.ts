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
  const flowId = searchParams.get("sb_flow_id");
  const oauthError = searchParams.get("error_description") || searchParams.get("error");
  const cookieReturn = (() => {
    try {
      const raw = request.cookies.get("gw_admin_auth_return")?.value;
      if (raw) {
        const parsed = JSON.parse(decodeURIComponent(raw));
        if (typeof parsed?.next === "string" && parsed.next.startsWith("/") && !parsed.next.startsWith("//")) {
          return parsed.next;
        }
      }
      const nextCookie = request.cookies.get("gw_auth_next")?.value;
      if (nextCookie) {
        const decoded = decodeURIComponent(nextCookie);
        if (decoded.startsWith("/") && !decoded.startsWith("//")) {
          return decoded;
        }
      }
      return null;
    } catch {
      return null;
    }
  })();
  const next = sanitizeNextPath(searchParams.get("next") || cookieReturn);
  const publicOrigin = resolvePublicOrigin(request);
  const errorRedirectPath = next.startsWith("/admin") ? "/admin" : "/login";

  if (oauthError) {
    const errorUrl = new URL(errorRedirectPath, publicOrigin);
    if (errorRedirectPath === "/login") {
      errorUrl.searchParams.set("next", next);
    }
    errorUrl.searchParams.set("auth_error", oauthError);
    return NextResponse.redirect(errorUrl);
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

    const { data: exchangeData, error } = await supabase.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined);
    if (!error) {
      if (next.startsWith("/admin")) {
        const { data: isAdmin, error: adminErr } = await supabase.rpc("is_admin");
        if (adminErr || isAdmin !== true) {
          const deniedEmail = exchangeData.user?.email;
          await supabase.auth.signOut({ scope: "local" });
          const deniedUrl = new URL("/admin", publicOrigin);
          deniedUrl.searchParams.set(
            "auth_error",
            deniedEmail
              ? `Access denied: ${deniedEmail} is not an authorized admin account.`
              : "Access denied: only authorized admin accounts can sign in here."
          );
          const deniedResponse = NextResponse.redirect(deniedUrl);
          response.cookies.getAll().forEach((cookie) => {
            deniedResponse.cookies.set(cookie.name, cookie.value, cookie);
          });
          deniedResponse.cookies.set("gw_admin_auth_return", "", { path: "/", maxAge: 0 });
          deniedResponse.cookies.set("gw_auth_next", "", { path: "/", maxAge: 0 });
          return deniedResponse;
        }
      }

      response.cookies.set("gw_admin_auth_return", "", { path: "/", maxAge: 0 });
      response.cookies.set("gw_auth_next", "", { path: "/", maxAge: 0 });
      return response;
    }

    console.error("Supabase code exchange error:", error);
    const friendlyError = /pkce code verifier not found/i.test(error.message)
      ? `${error.message} Make sure you start and finish sign-in on the same domain (${publicOrigin}) with cookies enabled, and that ${publicOrigin}/auth/callback is listed in Supabase Redirect URLs.`
      : error.message;
    const errorUrl = new URL(errorRedirectPath, publicOrigin);
    if (errorRedirectPath === "/login") {
      errorUrl.searchParams.set("next", next);
    }
    errorUrl.searchParams.set("auth_error", friendlyError);
    return NextResponse.redirect(errorUrl);
  }

  const errorUrl = new URL(errorRedirectPath, publicOrigin);
  if (errorRedirectPath === "/login") {
    errorUrl.searchParams.set("next", next);
  }
  errorUrl.searchParams.set("auth_error", "Missing OAuth authorization code.");
  return NextResponse.redirect(errorUrl);
}
