import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { browserAuth } from "@/lib/auth/hosted";
import { env } from "@/lib/env";
import { signInWithLink } from "@/lib/service/sign-in";

/** Where the emailed link ends (§19.3). It only works in the browser that asked for the email. */
export async function GET(request: NextRequest) {
  if (env.APP_MODE !== "hosted") return new Response(null, { status: 404 });
  const code = request.nextUrl.searchParams.get("code");
  const result = code ? await signInWithLink(await browserAuth(), code) : null;
  redirect(result?.ok ? "/" : "/login?link=failed");
}
