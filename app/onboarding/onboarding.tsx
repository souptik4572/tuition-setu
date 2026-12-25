"use client";

import { BadgeCheck, Database, FlaskConical, Trash2, Users } from "lucide-react";
import { useState, useTransition } from "react";
import { AboutYou, START } from "@/app/setup/setup-wizard";
import { helpClass, inputClass, labelClass } from "@/components/ts/field";
import { Key } from "@/components/ts/key";
import { ONBOARDING_STEPS, SetupFrame, setupCard } from "@/components/ts/setup-frame";
import { unreachable } from "@/lib/client/unreachable";
import { cn } from "@/lib/utils";
import { makeWorkspace } from "./actions";

export function Onboarding({ ai, preview }: { ai: string; preview: boolean }) {
  const [accepted, setAccepted] = useState(false);
  const [profile, setProfile] = useState(START);
  const [name, setName] = useState("");
  const [timezone, setTimezone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!accepted)
    return (
      <BeforeYouStart
        ai={ai}
        preview={preview}
        onAccept={() => {
          setAccepted(true);
          window.scrollTo(0, 0);
        }}
      />
    );

  const create = () =>
    startTransition(async () => {
      setError(null);
      try {
        const result = await makeWorkspace({ ...profile, name: name.trim() || profile.displayName, timezone, privacyAccepted: true });
        if (!result.ok) setError(result.error.message);
      } catch {
        setError(unreachable("save that"));
      }
    });

  return (
    <AboutYou
      profile={profile}
      onChange={setProfile}
      onContinue={create}
      steps={ONBOARDING_STEPS}
      step={2}
      title="Your workspace"
      action={pending ? "Saving…" : "Continue"}
      pending={pending}
      error={error}
    >
      <div className="flex flex-wrap gap-5">
        <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-2">
          <label htmlFor="workspace-name" className={labelClass}>
            Your tuition&apos;s name
          </label>
          <input id="workspace-name" type="text" value={name} maxLength={80} placeholder="For example, Mita's Tuition" onChange={(e) => setName(e.target.value)} aria-describedby="workspace-name-help" className={inputClass()} />
          <span id="workspace-name-help" className={helpClass}>
            Only you see this. Leave it empty to use your own name.
          </span>
        </div>
        <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-2">
          <label htmlFor="workspace-tz" className={labelClass}>
            Time zone
          </label>
          <select id="workspace-tz" value={timezone} onChange={(e) => setTimezone(e.target.value)} className={cn(inputClass(), "cursor-pointer")}>
            {[...new Set([timezone, ...Intl.supportedValuesOf("timeZone")])].map((zone) => (
              <option key={zone} value={zone}>
                {/* Some browsers still list India under its old name. */}
                {zone.replace("Asia/Calcutta", "Asia/Kolkata").replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>
      </div>
    </AboutYou>
  );
}

function BeforeYouStart({ ai, preview, onAccept }: { ai: string; preview: boolean; onAccept: () => void }) {
  const [understood, setUnderstood] = useState(false);
  const facts = [
    { icon: Database, title: "Where your data is stored", text: "In a database in Ireland, run by Supabase." },
    { icon: Users, title: "Who can see it", text: "Only people in your workspace, and whoever runs this TuitionSetu when they need to look after it." },
    {
      icon: BadgeCheck,
      title: "How updates are written",
      text: `By ${ai}. It's sent your notes, photos of your register, and your students' names, classes and marks. You check and approve each update, and nothing goes to parents until you send it.`,
    },
    ...(preview ? [{ icon: FlaskConical, title: "This is a preview", text: "Please use fictional student details. It may be reset after the hackathon." }] : []),
    { icon: Trash2, title: "Deleting everything", text: "Any time, from Settings in the phone app." },
  ];
  return (
    <SetupFrame steps={ONBOARDING_STEPS} step={1}>
      <form
        aria-labelledby="before-title"
        onSubmit={(e) => {
          e.preventDefault();
          onAccept();
        }}
        className={cn(setupCard, "mx-auto w-full max-w-[640px] flex-none")}
      >
        <h1 id="before-title" className="font-display text-[clamp(32px,4vw,40px)] leading-[1.1] font-bold tracking-[-1px] text-ink-strong">
          Before you start
        </h1>
        <ul className="flex flex-col gap-5">
          {facts.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3.5">
              <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-md bg-field text-ink-strong">
                <Icon className="size-6" strokeWidth={2.2} />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[17px] font-bold text-ink-strong">{title}</span>
                <span className="text-base leading-normal">{text}</span>
              </span>
            </li>
          ))}
        </ul>
        <a href="/privacy" target="_blank" rel="noopener" className="self-start text-base font-bold text-ocean underline">
          Read the full privacy notice
        </a>
        <label className="flex min-h-12 cursor-pointer items-center gap-3 text-[17px] font-bold text-ink-strong">
          <input type="checkbox" checked={understood} onChange={(e) => setUnderstood(e.target.checked)} className="size-6 cursor-pointer accent-sky" />I understand
        </label>
        <Key type="submit" size="big" disabled={!understood}>
          Continue
        </Key>
      </form>
    </SetupFrame>
  );
}
