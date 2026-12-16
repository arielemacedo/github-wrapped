import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthConfig } from "./lib/auth-config";

export async function proxy(request: NextRequest) {
  const config = getAuthConfig();
  const protectedRoute = request.nextUrl.pathname.startsWith("/meus-wrappeds");
  if (!config) return protectedRoute
    ? NextResponse.redirect(new URL("/entrar", request.url))
    : NextResponse.next();

  let response = NextResponse.next({ request });
  const client = createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values, cacheHeaders) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(cacheHeaders ?? {}).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });
  const { data, error } = await client.auth.getUser();
  if (protectedRoute && (error || !data.user)) {
    const redirect = NextResponse.redirect(new URL("/entrar", request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/meus-wrappeds/:path*", "/entrar", "/auth/:path*"] };
