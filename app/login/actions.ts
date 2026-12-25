"use server";

import { redirect } from "next/navigation";
import { endHostedSession } from "@/lib/auth/hosted";
import { signIn, signOut } from "@/lib/auth/local/session";
import { env } from "@/lib/env";
import { checkSecret, type LoginResult } from "@/lib/service/auth";

export async function login(value: string): Promise<LoginResult> {
  const result = await checkSecret(value);
  if (!result) redirect("/setup");
  if (!result.ok) return result;
  await signIn(result.member);
  redirect("/");
}

export async function logout(): Promise<void> {
  if (env.APP_MODE === "hosted") await endHostedSession("local");
  else await signOut();
  redirect("/login");
}

/** Hosted only. */
export async function logoutEverywhere(): Promise<void> {
  await endHostedSession("global");
  redirect("/login");
}
