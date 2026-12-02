import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const createClient = async (request: NextRequest) => {
  // Create an unmodified response
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    supabaseUrl || "https://bfxktbtobusflbvbiotb.supabase.co",
    supabaseKey || "sb_publishable_85D2M33SYckSQtlO--tEFQ_VSpxOjGO",
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options as any)
          );
        },
      },
    },
  );

  // Refresh auth session
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Strictly protect /admin routes on the server before any page/RSC runs
  if (request.nextUrl.pathname.startsWith("/admin")) {
    let isAdmin = false;
    if (user) {
      const { data } = await supabase.rpc("is_admin");
      isAdmin = data === true;
    }

    if (!isAdmin && request.nextUrl.pathname !== "/admin") {
      const adminGateUrl = request.nextUrl.clone();
      adminGateUrl.pathname = "/admin";
      adminGateUrl.search = "";
      const redirectResponse = NextResponse.redirect(adminGateUrl);
      supabaseResponse.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie.name, cookie.value);
      });
      return redirectResponse;
    }
  }

  return supabaseResponse;
};
