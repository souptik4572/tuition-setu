import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import type { EntryChoice, Language, Question, Questions } from "@/lib/mobile/contract";
import { LANGUAGE_LABEL } from "@/lib/schemas/common";
import { normalizePhone } from "@/lib/util/phone";
import { Choice, Choices, Field, RadioRow, SwitchRow } from "~/components/field";
import { GradeChoices } from "~/components/grade-choices";
import { Key } from "~/components/key";
import { NoteQuote } from "~/components/paper";
import { PhoneField } from "~/components/phone-field";
import { questionTitle } from "~/components/question-row";
import { Screen, TaskBar, Waiting } from "~/components/screen";
import { StudentSearch } from "~/components/student-search";
import { T } from "~/components/text";
import { toast } from "~/components/toast";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { call } from "~/lib/api";
import { useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";
import { font, useColors } from "~/theme";

export default function QuestionScreen() {
  const { id, from, done = "0" } = useLocalSearchParams<{ id: string; from?: "note" | "message"; done?: string }>();
  const router = useRouter();
  const { data, failure, refetch } = useQuery("questions", []);
  const { data: me } = useQuery("me", []);
  const question = data?.items.find((q) => q.id === id);
  useEffect(() => {
    if (question?.type === "failed_note") router.replace(`/note/${question.id}`);
  }, [question, router]);

  // Answering who a line is about can bring up its next question, "out of how many?".
  const next = async () => {
    const left = await call("questions").catch(() => null);
    const same = left?.items.find((q) => q.id === id);
    if (same) return refetch();
    const other = from ? undefined : left?.items[0];
    if (other) router.replace(other.type === "failed_note" ? `/note/${other.id}` : { pathname: "/question/[id]", params: { id: other.id, done: String(Number(done) + 1) } });
    else if (from && router.canGoBack()) router.back();
    else router.dismissTo("/");
  };

  if (!data || !me || !question || question.type === "failed_note") return <Waiting failure={failure} gone={!!data && !question} onRetry={() => void refetch()} />;
  return <Ask key={question.id + question.type + question.score?.index} question={question} students={data.students} canAdd={me.role !== "assistant"} language={me.defaultLanguage} position={from ? null : { n: Number(done) + 1, total: Number(done) + data.items.length }} next={next} />;
}

type AskProps = { question: Question; students: Questions["students"]; canAdd: boolean; language: Language; position: { n: number; total: number } | null; next: () => Promise<unknown> };

function Ask({ question: q, students, canAdd, language, position, next }: AskProps) {
  const w = useWords();
  const dates = useDates();
  const router = useRouter();
  const { act, busy } = useAct();
  const frame = {
    top: <TaskBar text={position && position.total > 1 ? w.question.of(position.n, position.total) : undefined} />,
    head: (
      <View style={{ paddingHorizontal: 20, gap: 16, paddingBottom: 14 }}>
        <T v="headline">{questionTitle(w, q)}</T>
        {!!q.quote && <NoteQuote large text={q.quote} caption={w.question.from(dates.weekday(q.classDate), q.batch)} />}
      </View>
    ),
  };
  const undo = () =>
    void act(() => call("undoResolve", q.id)).then((ok) => {
      if (ok) router.push(`/question/${q.id}`);
    });
  const resolve = async (choice: EntryChoice) => {
    const done = await act(() => call("resolveEntry", q.id, choice));
    if (!done) return;
    toast(done.data.name ? w.question.added(done.data.name) : w.question.leftOut, undo);
    await next();
  };
  const score = async (value: { scored: number; max: number } | null) => {
    if (await act(() => call("setEntryScore", q.id, q.score!.index, value))) await next();
  };
  const leaveLine = <Key variant="text" label={w.question.leaveLine} disabled={busy} onPress={() => void resolve({ ignore: true })} />;

  if (q.type === "unmatched_name") return <Who {...{ q, students, canAdd, language, frame, busy, resolve, leaveLine }} />;
  if (q.type === "unattributed") return <About {...{ students, frame, busy, resolve, leaveLine }} />;
  if (q.type === "missing_total") return <Total {...{ q, frame, busy, score }} />;
  if (q.type === "impossible_score") return <Impossible {...{ q, frame, busy, score }} />;
  if (q.type === "fee_prompt") {
    const answer = async (pending: boolean) => {
      if (await act(() => call("answerFeePrompt", q.id, pending))) await next();
    };
    return (
      <Screen
        top={frame.top}
        dock={
          <>
            <Key size="big" label={w.question.feeYes} disabled={busy} onPress={() => void answer(true)} />
            <Key variant="secondary" label={w.question.feeNo} disabled={busy} onPress={() => void answer(false)} />
          </>
        }
      >
        {frame.head}
      </Screen>
    );
  }
  return (
    <Screen top={frame.top} dock={<Key size="big" label={w.question.leaveIt} disabled={busy} onPress={() => void resolve({ ignore: true })} />}>
      {frame.head}
      <Key variant="secondary" label={w.question.showNote} onPress={() => router.push(`/note/${q.noteId}`)} style={{ marginHorizontal: 20 }} />
    </Screen>
  );
}

type Frame = { top: React.ReactElement; head: React.ReactElement };
type Resolve = (choice: EntryChoice) => Promise<void>;

function Who({ q, students, canAdd, language, frame, busy, resolve, leaveLine }: { q: Question; students: Questions["students"]; canAdd: boolean; language: Language; frame: Frame; busy: boolean; resolve: Resolve; leaveLine: React.ReactElement }) {
  const w = useWords();
  const candidates = q.candidateIds.flatMap((id) => students.find((s) => s.id === id) ?? []);
  const [way, setWay] = useState<string>(candidates[0]?.id ?? "else");
  const [other, setOther] = useState<string | null>(null);
  const [remember, setRemember] = useState(true);
  const [fresh, setFresh] = useState({ fullName: q.name, classGrade: "", parentPhone: "", parentLanguage: language });
  const chosen = way === "new" ? null : students.find((s) => s.id === (way === "else" ? other : way));
  const complete = !!fresh.fullName.trim() && !!fresh.classGrade.trim() && normalizePhone(fresh.parentPhone).ok;
  const missing = !fresh.fullName.trim() ? w.form.need.fullName : !fresh.classGrade.trim() ? w.form.need.classGrade : w.form.need.parentPhone;
  return (
    <Screen
      top={frame.top}
      dock={
        <>
          {way === "new" ? (
            <Key size="big" label={complete ? w.question.addAndUse(fresh.fullName.trim().split(/\s+/)[0]) : missing} disabled={busy || !complete} onPress={() => void resolve({ newStudent: fresh })} />
          ) : (
            <Key size="big" label={chosen ? w.question.yes(chosen.fullName.split(/\s+/)[0]) : w.question.pick} disabled={busy || !chosen} onPress={() => void resolve({ studentId: chosen!.id, rememberAlias: remember })} />
          )}
          {leaveLine}
        </>
      }
    >
      {frame.head}
      {candidates.map((s, i) => (
        <RadioRow key={s.id} label={s.fullName} second={[w.common.classAndBatch(s.classGrade, s.batch), i === 0 && w.question.likely].filter(Boolean).join(". ")} chosen={way === s.id} onPress={() => setWay(s.id)} />
      ))}
      <RadioRow label={w.question.someoneElse} chosen={way === "else"} onPress={() => setWay("else")} />
      {way === "else" && (
        <View style={{ paddingTop: 12 }}>
          <StudentSearch students={students.filter((s) => !q.candidateIds.includes(s.id))} chosen={other} onChoose={setOther} />
        </View>
      )}
      {canAdd && <RadioRow label={w.question.newStudent} chosen={way === "new"} onPress={() => setWay("new")} />}
      {way === "new" && (
        <View style={{ paddingHorizontal: 20, paddingTop: 14, gap: 16 }}>
          <Field label={w.form.name} value={fresh.fullName} onChangeText={(fullName) => setFresh({ ...fresh, fullName })} autoCapitalize="words" />
          <GradeChoices value={fresh.classGrade} onChange={(classGrade) => setFresh({ ...fresh, classGrade })} />
          <PhoneField value={fresh.parentPhone} onChange={(parentPhone) => setFresh({ ...fresh, parentPhone })} students={students} />
          <View style={{ gap: 8 }}>
            <T v="label">{w.form.messagesIn}</T>
            <Choices>
              {(["en", "bn", "hi"] as const).map((l) => (
                <Choice key={l} label={LANGUAGE_LABEL[l]} chosen={fresh.parentLanguage === l} onPress={() => setFresh({ ...fresh, parentLanguage: l })} />
              ))}
            </Choices>
          </View>
        </View>
      )}
      {chosen && <SwitchRow label={w.question.remember} help={w.question.rememberHelp(q.name, chosen.fullName.split(/\s+/)[0])} on={remember} onChange={setRemember} />}
    </Screen>
  );
}

function About({ students, frame, busy, resolve, leaveLine }: { students: Questions["students"]; frame: Frame; busy: boolean; resolve: Resolve; leaveLine: React.ReactElement }) {
  const w = useWords();
  const [id, setId] = useState<string | null>(null);
  const chosen = students.find((s) => s.id === id);
  return (
    <Screen
      top={frame.top}
      dock={
        <>
          <Key size="big" label={chosen ? w.question.its(chosen.fullName.split(/\s+/)[0]) : w.question.pick} disabled={busy || !chosen} onPress={() => void resolve({ studentId: chosen!.id, rememberAlias: false })} />
          {leaveLine}
        </>
      }
    >
      {frame.head}
      <StudentSearch students={students} chosen={id} onChoose={setId} />
    </Screen>
  );
}

const TOTALS = [15, 20, 25, 30, 50, 100];
type ScoreProps = { q: Question; frame: Frame; busy: boolean; score: (value: { scored: number; max: number } | null) => Promise<void> };

function Total({ q, frame, busy, score }: ScoreProps) {
  const w = useWords();
  const c = useColors();
  const scored = q.score?.scored ?? 0;
  const [max, setMax] = useState<number | null>(null);
  const [typed, setTyped] = useState<string | null>(null);
  const total = typed === null ? max : Number(typed) || null;
  const good = total !== null && total >= scored && total > 0;
  return (
    <Screen
      top={frame.top}
      dock={
        <>
          <Key size="big" label={good ? w.question.save(`${scored}/${total}`) : w.question.pickTotal} disabled={busy || !good} onPress={() => void score({ scored, max: total! })} />
          <Key variant="text" label={w.question.leaveScore} disabled={busy} onPress={() => void score(null)} />
        </>
      }
    >
      {frame.head}
      <View style={{ paddingHorizontal: 20, gap: 14 }}>
        <View accessible accessibilityLiveRegion="polite" accessibilityLabel={`${scored} / ${good ? total : "?"}`} style={{ alignItems: "center" }}>
          <T style={{ fontFamily: font.display, fontSize: 68, lineHeight: 80, includeFontPadding: false }} adjustsFontSizeToFit numberOfLines={1}>
            {scored}
            <T style={{ fontFamily: font.body, fontSize: 60, color: c.edge }}> / </T>
            {good ? total : "?"}
          </T>
          <T v="second">{good ? w.question.percent(Math.round((scored / total!) * 100)) : " "}</T>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {TOTALS.filter((t) => t >= scored).map((t) => (
            <Key
              key={t}
              variant="raised"
              size="big"
              label={String(t)}
              selected={typed === null && max === t}
              onPress={() => {
                setTyped(null);
                setMax(t);
              }}
              style={{ flexBasis: "30%", flexGrow: 1 }}
            />
          ))}
        </View>
        {typed === null ? <Key variant="text" label={w.question.different} onPress={() => setTyped("")} /> : <Field label={w.question.total} keyboardType="decimal-pad" value={typed} onChangeText={setTyped} autoFocus maxLength={6} />}
      </View>
    </Screen>
  );
}

function Impossible({ q, frame, busy, score }: ScoreProps) {
  const w = useWords();
  const [scored, setScored] = useState(String(q.score?.scored ?? ""));
  const [max, setMax] = useState(String(q.score?.max ?? ""));
  const value = { scored: Number(scored), max: Number(max) };
  const good = !!scored.trim() && value.max > 0 && value.scored >= 0 && value.scored <= value.max;
  return (
    <Screen
      top={frame.top}
      dock={
        <>
          <Key size="big" label={good ? w.question.save(`${value.scored}/${value.max}`) : w.question.fixScore} disabled={busy || !good} onPress={() => void score(value)} />
          <Key variant="text" label={w.question.leaveScore} disabled={busy} onPress={() => void score(null)} />
        </>
      }
    >
      {frame.head}
      <View style={{ paddingHorizontal: 20, flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Field label={w.question.score} keyboardType="decimal-pad" value={scored} onChangeText={setScored} maxLength={6} />
        </View>
        <View style={{ flex: 1 }}>
          <Field label={w.question.outOf} keyboardType="decimal-pad" value={max} onChangeText={setMax} maxLength={6} />
        </View>
      </View>
    </Screen>
  );
}
