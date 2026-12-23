"use server";

import { redirect } from "next/navigation";
import { signIn } from "@/lib/auth/local/session";
import type { ActionResult } from "@/lib/auth/types";
import type { Secret } from "@/lib/schemas/secret";
import type { SetupProfile } from "@/lib/schemas/settings";
import { setUp } from "@/lib/service/auth";

export async function completeSetup(profile: SetupProfile, secret: Secret): Promise<ActionResult<never>> {
  const result = await setUp(profile, secret);
  if (!result.ok) return result;
  if (!result.data) redirect("/login");
  await signIn(result.data);
  redirect("/setup/ai");
}
