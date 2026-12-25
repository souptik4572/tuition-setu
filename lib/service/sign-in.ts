import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { AuthError, Session, SupabaseClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { z } from "zod";
import { newSignInCode, signedInUser } from "@/lib/auth/hosted";
import { asMember } from "@/lib/auth/require-member";
import type { ActionResult } from "@/lib/auth/types";
import { findMembership } from "@/lib/db/queries/members";
import { listStudents } from "@/lib/db/queries/students";
import { createHostedWorkspace } from "@/lib/db/queries/workspaces";
import { loadSampleData } from "@/lib/db/sample-data";
import { env } from "@/lib/env";
import { NewWorkspace } from "@/lib/schemas/settings";

type Auth = SupabaseClient["auth"];

const refuse = (code: "invalid" | "quota" | "conflict", message: string) => ({ ok: false as const, error: { code, message } });

function refused(error: AuthError): ActionResult<never> {
  switch (error.code) {
    case "over_request_rate_limit":
      return refuse("quota", "Too many tries. Wait a few minutes, then try again.");
    case "email_address_invalid":
    case "validation_failed":
      return refuse("invalid", "That email address doesn't look right. Check it and try again.");
    // Supabase gives the same answer for a wrong code and an old one.
    case "otp_expired":
      return refuse("invalid", "That code didn't work. It may be mistyped or too old. Check the newest email, or ask for a new one.");
    default:
      // Supabase's own message can hold the email address, which never goes in a log.
      throw new Error(`Supabase sign-in failed: ${error.code ?? error.name}`);
  }
}

const tooManyEmails = () => refuse("quota", "Too many sign-in emails were asked for just now. Use the newest one you have, or wait a while and try again.");

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const g = globalThis as typeof globalThis & { __tsCodeEmails?: { address: string; at: number }[] };

/** Supabase limits only the emails it sends itself. Without this, anyone could flood an inbox or use up the day's emails. */
function takeEmailSlot(address: string): { giveBack: () => void } | null {
  const now = Date.now();
  const recent = (g.__tsCodeEmails ?? []).filter((e) => now - e.at < HOUR_MS);
  const mine = recent.filter((e) => e.address === address);
  if (recent.length >= 30 || mine.length >= 5 || mine.some((e) => now - e.at < MINUTE_MS)) return null;
  const slot = { address, at: now };
  g.__tsCodeEmails = [...recent, slot];
  return { giveBack: () => (g.__tsCodeEmails = g.__tsCodeEmails!.filter((e) => e !== slot)) };
}

/** Signing up, confirming the address and signing in are the same step, with the same email (E1): a new address gets an account (§19.3). */
export async function sendSignInEmail(email: string): Promise<ActionResult<null>> {
  const address = z.email().max(254).safeParse(typeof email === "string" ? email.trim() : "");
  if (!address.success) return refuse("invalid", "Type your email address, like name@example.com.");
  const slot = takeEmailSlot(address.data.toLowerCase());
  if (!slot) return tooManyEmails();
  let sent = false;
  try {
    const result = await emailCode(address.data);
    sent = result.ok;
    return result;
  } finally {
    if (!sent) slot.giveBack();
  }
}

async function emailCode(to: string): Promise<ActionResult<null>> {
  const { data, error } = await newSignInCode(to);
  if (error) return refused(error);
  const otp = data.properties.email_otp;
  if (otp.length !== 6) throw new Error("Set the email OTP length to 6 in Supabase (IMPL M13)");

  const code = `${otp.slice(0, 3)} ${otp.slice(3)}`;
  const html = readFileSync(join(process.cwd(), "emails", "sign-in-code.html"), "utf8").replaceAll("{{code}}", code).replaceAll("{{appUrl}}", env.APP_URL!);
  const { error: unsent } = await new Resend(env.RESEND_API_KEY).emails.send({ from: env.EMAIL_FROM, to, subject: `${code} is your TuitionSetu sign-in code`, html });
  if (!unsent) return { ok: true, data: null };
  if (unsent.statusCode === 429) return tooManyEmails();
  // Until EMAIL_FROM is on a domain verified at Resend, it delivers only to the address of the Resend account.
  if (unsent.message.startsWith("You can only send testing emails")) return refuse("invalid", "TuitionSetu can't email this address yet, because sign-in is still being tested.");
  // Its message can hold an email address too.
  throw new Error(`Resend refused the sign-in email: ${unsent.name} (${unsent.statusCode})`);
}

export async function signInWithCode(auth: Auth, email: string, code: string): Promise<ActionResult<Session>> {
  const { data, error } = await auth.verifyOtp({ email: String(email).trim(), token: String(code), type: "email" });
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
