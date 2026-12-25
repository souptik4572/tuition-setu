import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { requireMember } from "@/lib/auth/require-member";
import { AuthError } from "@/lib/auth/types";
import { env } from "@/lib/env";
import { Onboarding } from "./onboarding";

export const metadata: Metadata = { title: "Set up · TuitionSetu" };

/** H4 and H5 (§19.4): for someone who has signed in and has no workspace yet. */
export default async function OnboardingPage() {
  await connection();
  if (env.APP_MODE !== "hosted") notFound();
  const state = await requireMember().then(
    () => "member",
    (error: unknown) => {
      if (error instanceof AuthError) return error.code;
      throw error;
    },
  );
  if (state === "unauthenticated") redirect("/login");
  if (state !== "no_workspace") redirect("/");
  return <Onboarding ai={env.AI_PROVIDER_NAME!} preview={env.PREVIEW_INSTANCE} />;
}
