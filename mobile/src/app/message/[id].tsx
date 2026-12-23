import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useRef, useState } from "react";
import { Linking, Text, TextInput, View } from "react-native";
import type { ActionResult, Me, MessageDetail, Review } from "@/lib/mobile/contract";
import { Bubble, CheckedLine, OrangeBand } from "~/components/bubble";
import { SwitchRow } from "~/components/field";
import { IconKey, Key } from "~/components/key";
import { NoteQuote } from "~/components/paper";
import { Problem, Screen, TaskBar, Waiting } from "~/components/screen";
import { Sheet, SheetBody } from "~/components/sheet";
import { T } from "~/components/text";
import { toast } from "~/components/toast";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { call, type RewriteStyle } from "~/lib/api";
import { openQuestion } from "~/lib/open-question";
import { useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";
import { isDone, fixedScore, groups, nextRow } from "~/lib/week";
import { stopWriting, useWriter, write } from "~/lib/writer";
import { readingFont, useColors } from "~/theme";

export default function Message() {
  const { id, cycle } = useLocalSearchParams<{ id: string; cycle: string }>();
  const writer = useWriter();
  const { data: me } = useQuery("me", []);
  const { data: review, failure, refetch } = useQuery("review", [cycle, id], writer.finished);
  if (!me || !review?.detail) return <Waiting failure={failure} gone={!!me && review !== undefined} onRetry={() => void refetch()} />;
  return <Loaded key={id} me={me} review={review} detail={review.detail} failure={failure} refetch={refetch} />;
}

function Loaded({ me, review, detail, failure, refetch }: { me: Me; review: Review; detail: MessageDetail; failure: ReturnType<typeof useQuery>["failure"]; refetch: () => Promise<void> }) {
  const w = useWords();
  const c = useColors();
  const dates = useDates();
  const router = useRouter();
  const writer = useWriter();
  const { act, busy } = useAct();
  const { cycle, rows } = review;
  const { student, draft, chip } = detail;
  const name = student.messageName;
  const [asking, setAsking] = useState(false);
  const [rewriting, setRewriting] = useState(false);
  const [showing, setShowing] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [changed, setChanged] = useState<{ score: string; before: string } | null>(null);
  const approval = useRef<Promise<ActionResult<null>> | null>(null);

  const grouped = groups(rows).flatMap((g) => g.rows);
  // Finished ones first, so the count moves on as the teacher works through the week.
  const ordered = [...grouped.filter(isDone), ...grouped.filter((r) => !isDone(r))];
  const at = ordered.findIndex((r) => r.id === student.id);
  const after = ordered[at + 1] ?? null;
  const go = (to: string) => router.replace({ pathname: "/message/[id]", params: { id: to, cycle: cycle.id } });
  const writingThis = writer.current?.studentId === student.id;
  const canChange = me.role !== "assistant" && cycle.status !== "completed";

  /** On to the next message, or the finished week after the last one. */
  const advance = async () => {
    const next = nextRow(rows, student.id);
    if (next) return go(next.id);
    if (await act(() => call("completeCycle", cycle.id))) router.replace(`/done/${cycle.id}`);
    else await refetch();
  };
  const openWhatsApp = async () => {
    if (!draft) return;
    if (draft.status === "ready") {
      approval.current = call("approveDraft", draft.id);
      approval.current.catch(() => undefined);
    }
    try {
      await Linking.openURL(`https://wa.me/${student.phone}?text=${encodeURIComponent(draft.message)}`);
      setAsking(true);
    } catch {
      toast(w.message.noWhatsApp);
      if (approval.current && (await approval.current.catch(() => null))?.ok) await act(() => call("unapproveDraft", draft.id));
      approval.current = null;
      await refetch();
    }
  };
  const confirmSent = async () => {
    const sent = await act(async () => {
      const approved = await approval.current?.catch(() => call("approveDraft", draft!.id));
      return approved && !approved.ok ? approved : call("markSent", draft!.id);
    });
    setAsking(false);
    if (sent) await advance();
    else await refetch();
  };
  const notYet = () => {
    setAsking(false);
    void refetch();
  };
  const skip = async () => {
    if (!(await act(() => call("skipStudent", cycle.id, student.id)))) return;
    toast(w.message.skipped, () => void act(() => call("unskipStudent", cycle.id, student.id)).then((ok) => ok && go(student.id)));
    await advance();
  };
  const saveBody = async (body: string) => {
    const saved = await act(() => call("editDraft", draft!.id, body));
    if (saved) await refetch();
    return !!saved;
  };
  const rewrite = (style?: RewriteStyle) => {
    setRewriting(false);
    setChanged(null);
    void write(cycle.id, [student.id], style);
  };
  const writeIt = () => void write(cycle.id, [student.id]);

  const issues = draft?.guard?.issues ?? [];
  const fix = draft && detail.facts ? fixedScore(draft, detail.facts.assessments) : null;
  const wrong = draft && issues[0]?.rule === "G1" && issues[0].end > issues[0].start ? draft.body.slice(issues[0].start, issues[0].end) : null;
  const flagged = draft?.status === "flagged";
  const trend = detail.facts?.trendBasis;
  const quotes = [...new Set(detail.sources.map((s) => s.noteId))].map((noteId) => {
    const lines = detail.sources.filter((s) => s.noteId === noteId);
    return { noteId, day: lines[0].classDate, text: lines.map((s) => s.quote).join("\n") };
  });
  const openNote = (noteId: string) => <Key variant="text" label={w.message.openNote} onPress={() => router.push(`/note/${noteId}`)} style={{ alignSelf: "flex-start" }} />;

  const top = (
    <TaskBar
      text={w.message.of(at + 1, ordered.length)}
      right={after && editing === null ? <IconKey icon={ChevronRight} label={w.message.next} onPress={() => go(after.id)} /> : undefined}
    />
  );
  const head = (
    <View style={{ paddingHorizontal: 20, paddingBottom: 14 }}>
      <T v="title">{w.message.title(name)}</T>
      <T v="second">{w.message.to(name, student.parentName, student.language)}</T>
    </View>
  );
  const problem = failure && <Problem failure={failure} onRetry={() => void refetch()} />;

  if (writingThis)
    return (
      <Screen top={top} dock={<Key size="big" variant="secondary" label={w.messages.stop} onPress={stopWriting} />}>
        {head}
        <View style={{ paddingHorizontal: 20 }}>
          <Bubble message={writer.current!.text} language={student.language} writing />
        </View>
      </Screen>
    );

  if (draft && editing !== null) {
    const before = draft.message.slice(0, draft.bodyOffset).trimEnd();
    const end = draft.message.slice(draft.bodyOffset + draft.body.trim().length).trimStart();
    const text = { fontFamily: readingFont(student.language), fontSize: 17, lineHeight: 28, color: c.ink };
    return (
      <Screen
        top={<TaskBar close onBack={() => setEditing(null)} />}
        dock={
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Key size="big" variant="secondary" label={w.common.cancel} onPress={() => setEditing(null)} />
            <Key
              size="big"
              label={busy ? w.common.saving : w.message.saveAndCheck}
              disabled={busy || !editing.trim()}
              style={{ flex: 1 }}
              onPress={() =>
                void saveBody(editing).then((ok) => {
                  if (!ok) return;
                  setChanged(null);
                  setEditing(null);
                })
              }
            />
          </View>
        }
      >
        {head}
        <View style={{ paddingHorizontal: 20, gap: 8 }}>
          <Bubble language={student.language}>
            <Text style={text}>{before.replace(/\*/g, "")}</Text>
            <TextInput accessibilityLabel={w.message.editHelp} multiline scrollEnabled={false} autoFocus value={editing} onChangeText={setEditing} selectionColor={c.ocean} style={[text, { marginVertical: 10, backgroundColor: c.notebook, borderWidth: 1, borderColor: c.ink, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, textAlignVertical: "top" }]} />
            <Text style={text}>{end}</Text>
          </Bubble>
          <T v="second">{w.message.editHelp}</T>
        </View>
      </Screen>
    );
  }

  const error = writer.errors[student.id];
  const failed = error !== undefined && (
    <OrangeBand title={w.message.couldntWrite}>
      <T color="orangeText">{error || w.common.cantReach}</T>
    </OrangeBand>
  );

  if (!draft || chip === "no_notes" || chip === "notes" || chip === "needs_you" || (chip === "skipped" && !draft.body)) {
    const [title, dock] =
      chip === "needs_you"
        ? [w.message.questionFirst(name), <Key key="a" size="big" label={w.message.answerIt} disabled={busy} onPress={() => void act(() => openQuestion(student.id))} />]
        : chip === "skipped"
          ? [w.message.skipped, canChange && <Key key="u" size="big" variant="secondary" label={w.message.undoSkip} disabled={busy} onPress={() => void act(() => call("unskipStudent", cycle.id, student.id)).then(() => refetch())} />]
          : chip === "no_notes"
            ? [
                w.message.noNotes(name),
                <View key="n" style={{ gap: 8 }}>
                  <Key size="big" label={w.today.typeNote} onPress={() => router.push({ pathname: "/capture", params: { about: student.id } })} />
                  {canChange && <Key variant="text" label={w.message.skipWeek} disabled={busy} onPress={() => void skip()} />}
                </View>,
              ]
            : [
                w.message.notWritten,
                canChange && (
                  <View key="w" style={{ gap: 8 }}>
                    <Key size="big" label={w.message.write(name)} disabled={writer.running} onPress={writeIt} />
                    <Key variant="text" label={w.message.skipWeek} disabled={busy} onPress={() => void skip()} />
                  </View>
                ),
              ];
    return (
      <Screen top={top} dock={cycle.status === "completed" ? undefined : dock || <T v="second">{w.messages.ownerOnly}</T>}>
        {head}
        {problem}
        {failed}
        <View style={{ paddingHorizontal: 20, paddingTop: failed ? 14 : 0, gap: 14 }}>
          <T style={{ fontSize: 17, lineHeight: 26 }}>{title}</T>
          {quotes.map((q) => (
            <NoteQuote key={q.noteId} text={q.text} caption={w.message.yourNote(dates.weekday(q.day))} />
          ))}
        </View>
      </Screen>
    );
  }

  const sendable = draft.status === "ready" || draft.status === "approved";
  const dock = !canChange ? (
    cycle.status !== "completed" && <T v="second">{w.messages.ownerOnly}</T>
  ) : draft.status === "stale" ? (
    <Key size="big" label={w.message.writeAgain} disabled={writer.running} onPress={() => (draft.edited ? setRewriting(true) : rewrite())} />
  ) : draft.status === "skipped" ? (
    <Key size="big" variant="secondary" label={w.message.undoSkip} disabled={busy} onPress={() => void act(() => call("unskipStudent", cycle.id, student.id)).then(() => refetch())} />
  ) : sendable ? (
    <>
      <Key size="big" variant="whatsapp" label={w.message.send} disabled={busy} onPress={() => void openWhatsApp()} />
      {draft.status === "approved" && <Key variant="text" label={w.message.yes} disabled={busy} onPress={() => void confirmSent()} />}
    </>
  ) : flagged ? (
    fix ? (
      <Key
        size="big"
        label={w.message.changeTo(fix.score)}
        disabled={busy}
        onPress={() => {
          const before = draft.body;
          void saveBody(fix.body).then((ok) => ok && setChanged({ score: fix.score, before }));
        }}
      />
    ) : (
      <Key size="big" label={w.message.fix} disabled={busy} onPress={() => setEditing(draft.body)} />
    )
  ) : undefined;

  return (
    <Screen top={top} dock={dock || undefined} onRefresh={refetch}>
      {head}
      {problem}
      {failed}
      {draft.status === "stale" && <OrangeBand title={w.messages.stale} />}
      {draft.status === "approved" && <OrangeBand title={w.messages.opened} />}
      <View style={{ paddingHorizontal: 20, paddingTop: failed || draft.status === "stale" || draft.status === "approved" ? 14 : 0 }}>
        <Bubble
          message={draft.message}
          language={student.language}
          bodyOffset={draft.bodyOffset}
          highlights={draft.override ? undefined : issues.filter((i) => i.end > i.start && i.severity !== "warning").map((i) => ({ start: i.start, end: i.end, label: i.message }))}
        />
      </View>

      {flagged ? (
        <View style={{ marginTop: 14 }}>
          <OrangeBand title={wrong ? w.message.notInNotes(wrong) : w.messages.issue[issues[0]?.rule ?? "timeout"](name, student.language)}>
            {quotes.map((q) => (
              <View key={q.noteId} style={{ gap: 6 }}>
                <T color="orangeText">{w.message.wrote(dates.weekday(q.day))}</T>
                <NoteQuote text={q.text} />
                {openNote(q.noteId)}
              </View>
            ))}
            {canChange && <Key variant="text" label={wrong ? w.message.keep(wrong) : w.message.keepIt} disabled={busy} onPress={() => void act(() => call("dismissFlag", draft.id)).then(() => refetch())} />}
          </OrangeBand>
        </View>
      ) : (
        <View style={{ paddingHorizontal: 20 }}>
          {draft.status === "sent" && <CheckedLine text={draft.sentAt ? w.message.sentOn(dates.weekdayTime(draft.sentAt)) : w.messages.sent} />}
          {draft.status === "skipped" && <T v="label" style={{ paddingVertical: 10 }}>{w.message.skipped}</T>}
          {sendable &&
            (changed ? (
              <CheckedLine text={w.message.changed(changed.score)} action={canChange ? w.common.undo : undefined} onPress={() => void saveBody(changed.before).then((ok) => ok && setChanged(null))} />
            ) : draft.override ? (
              <CheckedLine text={w.message.kept} action={canChange && draft.status === "ready" ? w.common.undo : undefined} onPress={() => void act(() => call("restoreFlag", draft.id)).then(() => refetch())} />
            ) : (
              <CheckedLine text={w.message.matches} action={showing ? w.message.hide : w.message.showMe} onPress={() => setShowing(!showing)} />
            ))}
          {showing && sendable && (
            <View style={{ gap: 12, paddingBottom: 12 }}>
              {quotes.map((q) => (
                <View key={q.noteId}>
                  <NoteQuote text={q.text} caption={w.message.yourNote(dates.weekday(q.day))} />
                  {openNote(q.noteId)}
                </View>
              ))}
              {trend && <T v="second">{w.message.average(name, trend.previousAvgPct)}</T>}
            </View>
          )}
        </View>
      )}

      {canChange && draft.status === "ready" && me.includeFeeReminders && (
        <SwitchRow label={w.message.fee} help={w.message.feeHelp(name)} on={student.feesPending} disabled={busy} onChange={(on) => void act(() => call("setFeeLine", draft.id, on)).then(() => refetch())} />
      )}
      {canChange && draft.status !== "sent" && draft.status !== "skipped" && (
        <View style={{ paddingHorizontal: 20, paddingTop: 12, flexDirection: "row", gap: 10 }}>
          <Key size="small" variant="secondary" label={w.message.edit} onPress={() => setEditing(draft.body)} style={{ flex: 1 }} />
          <Key size="small" variant="secondary" label={w.message.rewrite} disabled={writer.running} onPress={() => setRewriting(true)} style={{ flex: 1 }} />
          <Key size="small" variant="secondary" label={w.message.skip} disabled={busy} onPress={() => void skip()} style={{ flex: 1 }} />
        </View>
      )}

      <Sheet open={asking} onClose={notYet} title={w.message.didYou(name, student.parentName)}>
        <SheetBody>
          <T>{w.message.didYouHelp(name)}</T>
          <Key size="big" label={busy ? w.common.saving : nextRow(rows, student.id) ? w.message.yesNext : w.message.yes} disabled={busy} onPress={() => void confirmSent()} />
          <Key variant="secondary" label={w.message.notYet} disabled={busy} onPress={notYet} />
          <Key variant="text" label={w.message.openAgain} disabled={busy} onPress={() => void openWhatsApp()} />
        </SheetBody>
      </Sheet>
      <Sheet open={rewriting} onClose={() => setRewriting(false)} title={w.message.howRewrite}>
        <SheetBody>
          {draft.edited && <T>{w.message.replaces}</T>}
          <Key variant="raised" label={w.message.shorter} onPress={() => rewrite("shorter")} />
          <Key variant="raised" label={w.message.warmer} onPress={() => rewrite("warmer")} />
          <Key variant="raised" label={w.message.formal} onPress={() => rewrite("formal")} />
          <Key variant="text" label={w.message.fresh} onPress={() => rewrite()} />
        </SheetBody>
      </Sheet>
    </Screen>
  );
}
