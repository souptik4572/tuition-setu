import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient, isAuthRetryableFetchError } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { env } from "@/lib/env";
import { AuthError, type Ctx } from "./types";

// Hosted mode only (§19.3). Only the server talks to Supabase: the web page and the phone app never do.

export type SignedInUser = NonNullable<Ctx["claims"]>;

/** The phone app has no cookie jar to rely on; it sends its session token as a header. */
export const bearerToken = (h: Headers) => /^Bearer (\S+)$/.exec(h.get("authorization") ?? "")?.[1];

/** No script in the page needs the session, so its cookies are out of reach of all of them. */
export const cookieOptions = () => ({ httpOnly: true, sameSite: "lax" as const, path: "/", secure: env.APP_URL!.startsWith("https://") });

/** In local mode there are no such sessions to find, whatever keys .env.local holds. */
function hostedOnly() {
  if (env.APP_MODE !== "hosted") throw new AuthError("unauthenticated");
}

/** A browser's session, kept in its cookies. */
export async function browserAuth() {
  hostedOnly();
  const jar = await cookies();
  return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL!, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookieOptions: cookieOptions(),
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (all) => {
        try {
          for (const { name, value, options } of all) jar.set(name, value, options);
        } catch {
          // A page can't set cookies while rendering; the proxy has already refreshed them.
        }
      },
    },
  }).auth;
}

const VERIFIER = "phone-code-verifier";

/** The phone keeps its own session, so nothing outlives the call except what `verifier` reads back. */
export function phoneAuth(verifier?: string) {
  hostedOnly();
  const memory = new Map<string, string>(verifier ? [[VERIFIER, verifier]] : []);
  const { auth } = createClient(env.NEXT_PUBLIC_SUPABASE_URL!, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: {
      flowType: "pkce",
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storageKey: "phone",
      storage: { getItem: (key) => memory.get(key) ?? null, setItem: (key, value) => void memory.set(key, value), removeItem: (key) => void memory.delete(key) },
    },
  });
  return { auth, verifier: () => memory.get(VERIFIER) };
}

/** Who is asking, from a token Supabase signed. Throws AuthError when no one is signed in. */
export async function signedInUser(): Promise<SignedInUser> {
  const token = bearerToken(await headers());
  const { data, error } = await (token ? phoneAuth().auth : await browserAuth()).getClaims(token);
  // Supabase being out of reach says nothing about the session, so it must not sign anyone out.
  if (error && isAuthRetryableFetchError(error)) throw error;
  if (!data || data.claims.role !== "authenticated") throw new AuthError("unauthenticated");
  return { sub: data.claims.sub, role: "authenticated", email: data.claims.email };
}

/** "local" ends this device's session; "global" ends every one, and the others notice within the hour. */
export async function endHostedSession(scope: "local" | "global"): Promise<void> {
  const token = bearerToken(await headers());
  if (token) await signedInUser();
  const { error } = token ? await phoneAuth().auth.admin.signOut(token, scope) : await (await browserAuth()).signOut({ scope });
  if (error) throw error;
}
