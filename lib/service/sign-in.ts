import "server-only";
import type { AuthError, Session, SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { signedInUser } from "@/lib/auth/hosted";
import { asMember } from "@/lib/auth/require-member";
import type { ActionResult } from "@/lib/auth/types";
import { findMembership } from "@/lib/db/queries/members";
import { listStudents } from "@/lib/db/queries/students";
import { createHostedWorkspace } from "@/lib/db/queries/workspaces";
import { loadSampleData } from "@/lib/db/sample-data";
import { NewWorkspace } from "@/lib/schemas/settings";

type Auth = SupabaseClient["auth"];

const refuse = (code: "invalid" | "quota" | "conflict", message: string) => ({ ok: false as const, error: { code, message } });

function refused(error: AuthError): ActionResult<never> {
  switch (error.code) {
    case "over_email_send_rate_limit":
      return refuse("quota", "Too many sign-in emails were asked for just now. Use the newest one you have, or wait a while and try again.");
    case "over_request_rate_limit":
      return refuse("quota", "Too many tries. Wait a few minutes, then try again.");
    case "email_address_not_authorized":
      return refuse("invalid", "TuitionSetu can't email this address yet, because sign-in is still being tested.");
    case "email_address_invalid":
    case "validation_failed":
      return refuse("invalid", "That email address doesn't look right. Check it and try again.");
    // Supabase gives the same answer for a wrong code and an old one.
    case "otp_expired":
      return refuse("invalid", "That code didn't work. It may be mistyped or too old. Check the newest email, or ask for a new one.");
    case "bad_code_verifier":
    case "flow_state_not_found":
    case "flow_state_expired":
    case "pkce_code_verifier_not_found":
      return refuse("invalid", "That link didn't work. It opens once, on the device you asked from. Ask for a new one.");
    default:
      // Supabase's own message can hold the email address, which never goes in a log.
      throw new Error(`Supabase sign-in failed: ${error.code ?? error.name}`);
  }
}

/** Signing up and signing in are the same step: a new address gets an account (§19.3). */
export async function sendSignInEmail(auth: Auth, email: string, emailRedirectTo: string): Promise<ActionResult<null>> {
  const address = z.email().max(254).safeParse(typeof email === "string" ? email.trim() : "");
  if (!address.success) return refuse("invalid", "Type your email address, like name@example.com.");
  const { error } = await auth.signInWithOtp({ email: address.data, options: { emailRedirectTo } });
  return error ? refused(error) : { ok: true, data: null };
}

export async function signInWithCode(auth: Auth, email: string, code: string): Promise<ActionResult<Session>> {
  const { data, error } = await auth.verifyOtp({ email: String(email).trim(), token: String(code), type: "email" });
  return error ? refused(error) : { ok: true, data: data.session! };
}

/** `code` is what Supabase adds to the address the emailed link ends at. It's worthless without the verifier `auth` holds. */
export async function signInWithLink(auth: Auth, code: string): Promise<ActionResult<Session>> {
  const { data, error } = await auth.exchangeCodeForSession(String(code));
  return error ? refused(error) : { ok: true, data: data.session! };
}

/** The person's first workspace. Asking again, after an answer that got lost, doesn't make a second one. */
export async function createWorkspace(input: NewWorkspace): Promise<ActionResult<null>> {
  const parsed = NewWorkspace.safeParse(input);
  if (!parsed.success) return refuse("invalid", parsed.error.issues[0].message);
  const user = await signedInUser();
  if (!(await findMembership(user))) await createHostedWorkspace(user, parsed.data);
  return { ok: true, data: null };
}

export async function loadSampleStudents(): Promise<ActionResult<null>> {
  return asMember("owner", "Only the owner can add sample students.", async (ctx) => {
    if ((await listStudents(ctx)).length === 0) await loadSampleData(ctx);
    return { ok: true, data: null };
  });
}
