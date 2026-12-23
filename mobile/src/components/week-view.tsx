import { useRouter } from "expo-router";
import { View } from "react-native";
import type { Me, Review, ReviewRow } from "@/lib/mobile/contract";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { call } from "~/lib/api";
import { openQuestion } from "~/lib/open-question";
import { useAct } from "~/lib/use-act";
import { groups, isDone, nextStep } from "~/lib/week";
import { stopWriting, useWriter, write } from "~/lib/writer";
import { Bridge } from "./bridge";
import { GroupHeading, Row } from "./field";
import { Key } from "./key";
import { T } from "./text";

/** Everyone's message for a week, what needs a look first. */
export function WeekList({ review }: { review: Review }) {
  const w = useWords();
  const dates = useDates();
  const router = useRouter();
  const writer = useWriter();
  const { cycle, rows } = review;
  const sent = rows.filter((r) => r.chip === "sent").length;
  const heading = { check: w.messages.check, ready: w.messages.ready, toWrite: w.messages.toWrite, noNotes: w.messages.noNotes, sent: w.messages.sent };
  const second = (r: ReviewRow) => {
    if (writer.current?.studentId === r.id || r.chip === "writing") return w.messages.writing;
    if (writer.errors[r.id] !== undefined && r.canWrite) return w.messages.couldntWrite;
    if (r.chip === "flagged") return w.messages.issue[r.issue ?? "timeout"](r.messageName, r.language);
    if (r.chip === "stale") return w.messages.stale;
    if (r.chip === "needs_you") return w.messages.question;
    if (r.chip === "approved") return w.messages.opened;
    if (r.chip === "checked") return w.messages.to(r.messageName, r.parentName, r.language);
    if (r.chip === "no_notes") return w.messages.addOrSkip;
    if (r.chip === "sent") return r.sentAt ? w.messages.sentAt(dates.time(r.sentAt)) : w.messages.sent;
    return r.chip === "skipped" ? w.messages.skipped : w.messages.notesSaved;
  };
  return (
    <>
      <View style={{ paddingHorizontal: 20, paddingBottom: 4, flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
        <T>{w.messages.sentOf(sent, rows.length)}</T>
        <T v="second">{dates.range(cycle.startsOn, cycle.endsOn)}</T>
      </View>
      <Bridge total={rows.length} done={sent} complete={rows.length > 0 && rows.every(isDone)} label={w.messages.sentOf(sent, rows.length)} />
      {groups(rows).map((g) => (
        <View key={g.key}>
          <GroupHeading title={heading[g.key]} right={String(g.rows.length)} />
          {g.rows.map((r) => (
            <Row key={r.id} name={r.fullName} second={second(r)} check={g.key === "check"} onPress={() => router.push({ pathname: "/message/[id]", params: { id: r.id, cycle: cycle.id } })} />
          ))}
        </View>
      ))}
    </>
  );
}

/** The next step for the week. An assistant only reads. */
export function WeekDock({ review, me, refetch }: { review: Review; me: Me; refetch: () => Promise<void> }) {
  const w = useWords();
  const router = useRouter();
  const writer = useWriter();
  const { act, busy } = useAct();
  const { cycle } = review;
  if (me.role === "assistant") return <T v="second">{w.messages.ownerOnly}</T>;
  if (writer.running) return <Key size="big" variant="secondary" label={w.messages.stop} onPress={stopWriting} />;
  const step = nextStep(review);
  if (!step) return cycle.status === "completed" ? <Key size="big" label={w.messages.summary} onPress={() => router.push(`/done/${cycle.id}`)} /> : null;
  const finish = async () => {
    if (await act(() => call("completeCycle", cycle.id))) router.push(`/done/${cycle.id}`);
    else await refetch();
  };
  const open = (id: string) => router.push({ pathname: "/message/[id]", params: { id, cycle: cycle.id } });
  switch (step.kind) {
    case "write":
      return <Key size="big" label={w.messages.write(step.ids.length)} onPress={() => void write(cycle.id, step.ids)} />;
    case "read":
      return <Key size="big" label={w.messages.read(step.row.messageName)} onPress={() => open(step.row.id)} />;
    case "check":
      return <Key size="big" label={w.messages.checkOne(step.row.messageName)} onPress={() => open(step.row.id)} />;
    case "answer":
      return <Key size="big" label={w.messages.answer(step.row.messageName)} disabled={busy} onPress={() => void act(() => openQuestion(step.row.id))} />;
    case "finish":
      return <Key size="big" label={w.messages.finish} disabled={busy} onPress={() => void finish()} />;
    case "skip":
      return (
        <Key
          size="big"
          label={w.messages.skipLast(step.ids.length)}
          disabled={busy}
          onPress={() =>
            void act(async () => {
              for (const id of step.ids) {
                const skipped = await call("skipStudent", cycle.id, id);
                if (!skipped.ok) return skipped;
              }
              return { ok: true, data: null };
            }).then((ok) => (ok ? finish() : refetch()))
          }
        />
      );
  }
}
