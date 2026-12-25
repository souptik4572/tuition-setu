import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { SetupFrame } from "@/components/ts/setup-frame";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Privacy notice · TuitionSetu" };

/** Hosted only: in local mode the records never leave the tutor's laptop. Public, so it can be read before signing up. */
export default async function PrivacyPage() {
  await connection();
  if (env.APP_MODE !== "hosted") notFound();
  const ai = env.AI_PROVIDER_NAME!;
  const sections = [
    {
      title: "What is stored",
      text: [
        "Your email address, the name and sign-off you choose, and what you put in: students' names, classes, batches, subjects and marks, parents' names and WhatsApp numbers, your class notes, and the updates written from them.",
        "Photos of your register are read and then dropped. They aren't stored.",
        "A record of actions, such as when an update was approved or sent, and how long each AI request took. It never holds the text of a note or message.",
      ],
    },
    { title: "Where", text: ["In a database in Ireland, run by Supabase. It travels there encrypted. Your sign-in emails are sent by Resend, which sees your email address and nothing else from here."] },
    {
      title: "Who can see it",
      text: ["People in your workspace. No other tutor can: the database itself checks who is asking, on every request.", "Whoever runs this TuitionSetu can reach the database when they need to look after it."],
    },
    {
      title: `What ${ai} is sent`,
      text: [
        `${ai} reads your notes and writes the updates. For that it's sent your notes, photos of your register, and students' names, classes, marks and the lasting notes you keep about them.`,
        "It isn't sent parents' names or numbers, unless you write one in a note.",
      ],
    },
    { title: "What goes to parents", text: ["Nothing, until you send it. TuitionSetu opens WhatsApp with the update written, and you press Send yourself."] },
    {
      title: "Deleting it",
      text: [
        "Delete one student from their page, or everything from Settings in the phone app. It goes from the database at once, and from its backups as they expire.",
        "Your sign-in email address stays until you ask whoever runs this TuitionSetu to remove it.",
      ],
    },
    { title: "Cookies", text: ["Only the ones that keep you signed in. There's no advertising and no tracking."] },
  ];
  return (
    <SetupFrame>
      <article className="mx-auto flex w-full max-w-[680px] flex-col gap-7">
        <h1 className="font-display text-[clamp(32px,4vw,40px)] leading-[1.1] font-bold tracking-[-1px] text-ink-strong">Privacy notice</h1>
        {env.PREVIEW_INSTANCE && <p className="text-[17px] leading-normal font-bold">This is a preview. Please use fictional student details. It may be reset after the hackathon.</p>}
        {sections.map(({ title, text }) => (
          <section key={title} className="flex flex-col gap-2">
            <h2 className="text-xl font-bold text-ink-strong">{title}</h2>
            {text.map((p) => (
              <p key={p} className="text-[17px] leading-normal">
                {p}
              </p>
            ))}
          </section>
        ))}
      </article>
    </SetupFrame>
  );
}
