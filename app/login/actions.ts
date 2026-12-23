"use server";

import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/auth/local/session";
import { checkSecret, type LoginResult } from "@/lib/service/auth";

export async function login(value: string): Promise<LoginResult> {
  const result = await checkSecret(value);
  if (!result) redirect("/setup");
  if (!result.ok) return result;
  await signIn(result.member);
  redirect("/");
}

export async function logout(): Promise<void> {
  await signOut();
  redirect("/login");
}
