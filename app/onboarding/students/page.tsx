import { Check } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { KeyLink } from "@/components/ts/key";
import { ONBOARDING_STEPS, SetupFrame, setupCard } from "@/components/ts/setup-frame";
import { requirePageMember } from "@/lib/auth/require-member";
import { listStudents } from "@/lib/db/queries/students";
import { getWorkspace } from "@/lib/db/queries/workspaces";
import { env } from "@/lib/env";
import { LANGUAGE_LABEL } from "@/lib/schemas/common";
import { cn } from "@/lib/utils";
import { ChooseStudents } from "./choose-students";

export const metadata: Metadata = { title: "Add students · TuitionSetu" };

const TONE = { warm: "Warm", neutral: "Neutral", formal: "Formal" };

/** H6, then H6-Done once there are students. */
export default async function OnboardingStudentsPage() {
  await connection();
  if (env.APP_MODE !== "hosted") notFound();
  const ctx = await requirePageMember("owner");
  const [workspace, students] = await Promise.all([getWorkspace(ctx), listStudents(ctx)]);
  if (students.length === 0)
    return (
      <SetupFrame steps={ONBOARDING_STEPS} step={3}>
        <ChooseStudents preview={env.PREVIEW_INSTANCE} />
      </SetupFrame>
    );

  const { name, tone, defaultLanguage } = workspace!;
  return (
    <SetupFrame>
      <section aria-labelledby="done-title" className={cn(setupCard, "mx-auto w-full max-w-[640px] flex-none")}>
        <div className="flex flex-col gap-2">
          <h1 id="done-title" className="font-display text-[clamp(32px,4vw,40px)] leading-[1.1] font-bold tracking-[-1px] text-ink-strong">
            You&apos;re set.
          </h1>
          <p className="text-[17px] leading-normal text-muted-foreground">Your first updates are ready to write.</p>
        </div>
        <div className="flex flex-col gap-3 rounded-lg bg-field p-5">
          <h2 className="text-xl font-bold text-ink-strong">{name}</h2>
          <ul className="flex flex-col gap-2.5 text-base leading-normal">
            {[students.length === 1 ? "1 student" : `${students.length} students`, `${TONE[tone]} tone, ${LANGUAGE_LABEL[defaultLanguage]} by default`].map((line) => (
              <li key={line} className="flex gap-2.5">
                <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-ocean" strokeWidth={2.6} />
                {line}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap gap-3">
          <KeyLink href="/cycles/current" size="big">
            Write updates
          </KeyLink>
          <KeyLink href="/" variant="secondary" size="big">
            Look around first
          </KeyLink>
        </div>
      </section>
    </SetupFrame>
  );
}
