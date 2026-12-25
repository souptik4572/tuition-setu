"use client";

import { PenLine, Users } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Banner } from "@/components/ts/banner";
import { KeyLink } from "@/components/ts/key";
import { setupCard } from "@/components/ts/setup-frame";
import { unreachable } from "@/lib/client/unreachable";
import { cn } from "@/lib/utils";
import { addSampleStudents } from "../actions";

const option = "flex w-full cursor-pointer items-start gap-3.5 rounded-lg border-2 p-4 text-left text-ink no-underline disabled:cursor-default";
const tile = "flex size-11 shrink-0 items-center justify-center rounded-md bg-surface text-ocean";

export function ChooseStudents({ preview }: { preview: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const sample = () =>
    startTransition(async () => {
      setError(null);
      const result = await addSampleStudents().catch(() => null);
      if (!result?.ok) setError(result?.error.message ?? unreachable("add them"));
    });

  return (
    <section aria-labelledby="add-title" className={cn(setupCard, "mx-auto w-full max-w-[640px] flex-none")}>
      <div className="flex flex-col gap-2">
        <h1 id="add-title" className="font-display text-[clamp(32px,4vw,40px)] leading-[1.1] font-bold tracking-[-1px] text-ink-strong">
          Add students
        </h1>
        <p className="text-[17px] leading-normal text-muted-foreground">Pick one. You can add more any time.</p>
      </div>
      <div className="flex flex-col gap-3">
        <button type="button" onClick={sample} disabled={pending} className={cn(option, "border-sky bg-sky-tint")}>
          <span aria-hidden className={tile}>
            <Users className="size-6" strokeWidth={2.2} />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[17px] font-bold text-on-sky-tint">{pending ? "Loading sample students…" : "Load sample students"}</span>
            <span className="text-base leading-normal">Recommended. 6 fictional students with two weeks of notes: the quickest way to see how it works.</span>
          </span>
        </button>
        <Link href="/students/new" className={cn(option, "border-hairline bg-surface")}>
          <span aria-hidden className={cn(tile, "bg-field")}>
            <PenLine className="size-6" strokeWidth={2.2} />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[17px] font-bold text-ink-strong">Add my own</span>
            <span className="text-base leading-normal">Type them in one at a time.{preview && " Keep them fictional while this is a preview."}</span>
          </span>
        </Link>
      </div>
      {error && <Banner variant="flag">{error}</Banner>}
      <KeyLink href="/" variant="text" className="self-center">
        I&apos;ll add students later
      </KeyLink>
    </section>
  );
}
