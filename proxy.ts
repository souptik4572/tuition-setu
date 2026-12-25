import { createServerClient } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { cookieOptions } from "@/lib/auth/hosted";
import { env } from "@/lib/env";

// Only checks that a session cookie, or the phone app's bearer token, exists (§9.2). The real check is requireMember() in every
// page, action and route handler, which reads the database.

const PUBLIC = [/^\/setup$/, /^\/login(\/forgot)?$/, /^\/pair$/, /^\/api\/ai\/health$/, /^\/api\/mobile\/(hello|login|setup)$/];
const PUBLIC_HOSTED = [/^\/login$/, /^\/privacy$/, /^\/auth\/callback$/, /^\/api\/mobile\//];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const signedOut = () => (pathname.startsWith("/api/") ? Response.json({ error: "unauthenticated" }, { status: 401 }) : NextResponse.redirect(new URL("/login", request.url)));

  if (env.APP_MODE === "hosted") {
    if (request.headers.has("authorization")) return NextResponse.next();
    const { signedIn, response } = await refreshedSession(request);
    // Server Actions answer a signed-out caller themselves, so a note being typed isn't lost to a redirect.
    return signedIn || request.headers.has("next-action") || PUBLIC_HOSTED.some((path) => path.test(pathname)) ? response : signedOut();
  }

  if (request.cookies.has("ts_session") || request.headers.has("authorization") || PUBLIC.some((path) => path.test(pathname))) return NextResponse.next();
  return signedOut();
}

/** Pages can't set cookies while rendering, so a session about to end is renewed here, for the page and the browser both. */
async function refreshedSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { auth } = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL!, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookieOptions: cookieOptions(),
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (all, headers) => {
        for (const { name, value } of all) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of all) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });
  const { data, error } = await auth.getClaims();
  // With Supabase out of reach no one can tell, and the page itself will say so.
  return { signedIn: data !== null || isAuthRetryableFetchError(error), response };
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
