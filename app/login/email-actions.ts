"use server";

import { redirect } from "next/navigation";
import { browserAuth } from "@/lib/auth/hosted";
import type { ActionResult } from "@/lib/auth/types";
import { sendSignInEmail, signInWithCode } from "@/lib/service/sign-in";

export async function sendEmail(email: string): Promise<ActionResult<null>> {
  return sendSignInEmail(email);
}

export async function enterCode(email: string, code: string): Promise<ActionResult<never>> {
  const result = await signInWithCode(await browserAuth(), email, code);
  if (!result.ok) return result;
  redirect("/");
}
