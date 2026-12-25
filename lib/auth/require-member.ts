import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { findMembership, getMember } from "@/lib/db/queries/members";
import { env } from "@/lib/env";
import { bearerToken, signedInUser } from "./hosted";
import { SESSION_COOKIE, validateSession } from "./local/session";
import { AuthError, ROLE_RANK, type ActionResult, type Ctx, type Role } from "./types";

/**
 * The signed-in member, checked against the database on every call (§9.2: the proxy only looks
 * for the cookie). Throws AuthError; every page, Server Action and Route Handler starts here.
 */
export async function requireMember(minRole: Role = "assistant"): Promise<Ctx> {
  if (env.APP_MODE === "hosted") {
    const claims = await signedInUser();
    const member = await findMembership(claims);
    if (!member) throw new AuthError("no_workspace");
    if (ROLE_RANK[member.role] < ROLE_RANK[minRole]) throw new AuthError("forbidden");
    return { userId: member.userId, memberId: member.id, workspaceId: member.workspaceId, role: member.role, claims };
  }

  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? bearerToken(await headers());
  const session = token ? await validateSession(token) : null;
  if (!session) throw new AuthError("unauthenticated");

  const member = await getMember({ workspaceId: session.workspaceId, memberId: session.memberId, system: true }, session.memberId);
  if (member?.status !== "active") throw new AuthError("unauthenticated");
  if (ROLE_RANK[member.role] < ROLE_RANK[minRole]) throw new AuthError("forbidden");
  return { userId: member.userId, memberId: member.id, workspaceId: member.workspaceId, role: member.role };
}

/** For pages: a signed-out visitor goes to sign in, and a new one to make their workspace. */
export async function requirePageMember(minRole: Role = "assistant"): Promise<Ctx> {
  try {
    return await requireMember(minRole);
  } catch (error) {
    if (error instanceof AuthError && error.code === "unauthenticated") redirect("/login");
    if (error instanceof AuthError && error.code === "no_workspace") redirect("/onboarding");
    throw error;
  }
}

/**
 * For Server Actions, which return a result instead of throwing to the client (IMPL §3.1): runs
 * `fn` as the member, or says why it can't. `forbidden` names who can do it instead.
 */
export async function asMember<T>(minRole: Role, forbidden: string, fn: (ctx: Ctx) => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  let ctx: Ctx;
  try {
    ctx = await requireMember(minRole);
  } catch (error) {
    if (!(error instanceof AuthError) || error.code === "no_workspace") throw error;
    if (error.code === "forbidden") return { ok: false, error: { code: "forbidden", message: forbidden } };
    return { ok: false, error: { code: "unauthenticated", message: "You've been signed out. Sign in again, then try once more." } };
  }
  return fn(ctx);
}
