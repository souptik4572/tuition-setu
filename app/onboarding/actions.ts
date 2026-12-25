"use server";

import { redirect } from "next/navigation";
import type { ActionResult } from "@/lib/auth/types";
import type { NewWorkspace } from "@/lib/schemas/settings";
import { createWorkspace, loadSampleStudents } from "@/lib/service/sign-in";
import { refreshed } from "@/lib/service/refreshed";

export async function makeWorkspace(input: NewWorkspace): Promise<ActionResult<null>> {
  const result = await createWorkspace(input);
  if (!result.ok) return result;
  redirect("/onboarding/students");
}

export async function addSampleStudents(): Promise<ActionResult<null>> {
  return refreshed(loadSampleStudents());
}
