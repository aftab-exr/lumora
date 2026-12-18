import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

const PRIVATE_ROUTES = ["/dashboard", "/journal", "/checklist", "/mood"];

function hasSupabaseAuthCookie(req) {
  return req.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"));
}

function redirectWithCookies(url, sourceRes) {
  const redirectRes = NextResponse.redirect(url);
  for (const cookie of sourceRes.cookies.getAll()) {
    redirectRes.cookies.set(cookie);
  }
  return redirectRes;
}

export async function proxy(req) {
  const currentPath = req.nextUrl.pathname;
  const requiresAuth = PRIVATE_ROUTES.some((route) =>
    currentPath.startsWith(route)
  );

  // Fast path: no auth cookie means zero remote Supabase call
  if (!hasSupabaseAuthCookie(req)) {
    if (requiresAuth || currentPath === "/") {
      const loginUrl = req.nextUrl.clone();
      loginUrl.pathname = "/login";
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  let res = NextResponse.next({
    request: { headers: req.headers },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookieList) {
          for (const { name, value } of cookieList) {
            req.cookies.set(name, value);
          }
          res = NextResponse.next({
            request: { headers: req.headers },
          });
          for (const { name, value, options } of cookieList) {
            res.cookies.set(name, value, options);
          }
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if ((requiresAuth || currentPath === "/") && !user) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    return redirectWithCookies(loginUrl, res);
  }

  if ((currentPath === "/login" || currentPath === "/") && user) {
    const dashboardUrl = req.nextUrl.clone();
    dashboardUrl.pathname = "/dashboard";
    return redirectWithCookies(dashboardUrl, res);
  }

  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|auth/callback|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
