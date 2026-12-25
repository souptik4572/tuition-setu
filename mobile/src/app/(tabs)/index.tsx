import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { Camera, ChevronRight, Mic, PenLine } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import type { Today } from "@/lib/mobile/contract";
import { BatchSheet, gradesOf } from "~/components/batch-sheet";
import { Bridge } from "~/components/bridge";
import { OrangeBand } from "~/components/bubble";
import { Key } from "~/components/key";
import { RuledPaper } from "~/components/paper";
import { QuestionRow } from "~/components/question-row";
import { Problem, Screen, TabHeader } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { batchJustTaught, parseBatch } from "~/lib/class-time";
import { usePref } from "~/lib/prefs";
import { useQuery } from "~/lib/query";
import { planReminders } from "~/lib/reminders";
import { font, readingFont, useColors } from "~/theme";

const MONTH_MS = 30 * 24 * 3600_000;

export default function TodayScreen() {
  const [finishSetup] = usePref("finishSetup");
  const { data, failure, refetch } = useQuery("today", []);
  const [reminders] = usePref("reminders");
  const [locale] = usePref("locale");
  useEffect(() => {
    if (data) void planReminders(data);
  }, [data, reminders, locale]);
  if (finishSetup) return <Redirect href="/finish-setup" />;
  if (!data) return <Screen tab>{failure && <Problem failure={failure} onRetry={() => void refetch()} />}</Screen>;
  return <Loaded today={data} failure={failure} refetch={refetch} />;
}

function Loaded({ today, failure, refetch }: { today: Today; failure: ReturnType<typeof useQuery>["failure"]; refetch: () => Promise<void> }) {
  const w = useWords();
  const c = useColors();
  const dates = useDates();
  const router = useRouter();
  const [locale] = usePref("locale");
  const [hosted] = usePref("hosted");
  const params = useLocalSearchParams<{ batch?: string }>();
  const [choosing, setChoosing] = useState(false);
  const { me, students, questions } = today;
  const justTaught = batchJustTaught([...new Set(students.flatMap((s) => s.batch ?? []))], me.timezone);
  // An empty `batch` means "no batch" was chosen, which also wins over the clock.
  const batch = params.batch === undefined ? (justTaught?.label ?? null) : params.batch || null;
  const time = batch ? parseBatch(batch) : null;
  const inBatch = students.filter((s) => s.batch === batch);
  const withNotes = students.filter((s) => s.week !== "no_notes").length;
  const headline = !students.length ? w.today.noStudents : time ? w.today.afterBatch(time.clock) : w.today.anyDay;
  const noteParams = batch ? { batch } : {};
  // Skipping a student with no notes leaves a draft too, so this can only be true before anything has happened.
  const firstNote = withNotes === 0 && !questions.length;
  const messages = () => router.push("/messages");

  return (
    <Screen tab onRefresh={refetch} top={<TabHeader line={dates.long(today.day)} headline={headline} name={me.displayName} />}>
      {failure && <Problem failure={failure} onRetry={() => void refetch()} />}
      {!failure && !today.ai.reachable && <View style={{ marginTop: 12 }}><OrangeBand title={today.ai.cloud ? w.today.cloudOff(today.ai.cloud) : w.today.aiOff} /></View>}
      {!failure && !today.ai.loopback && !hosted && <View style={{ marginTop: 12 }}><OrangeBand title={today.ai.cloud ? w.today.cloud(today.ai.cloud) : w.today.aiElsewhere} /></View>}
      {!students.length ? (
        <View style={{ padding: 20, gap: 20 }}>
          <T style={{ fontSize: 17, lineHeight: 26 }}>{w.today.noStudentsHelp}</T>
          {me.role !== "assistant" && <Key size="big" label={w.students.add} onPress={() => router.push("/add-student")} />}
        </View>
      ) : (
        <>
          <View style={{ paddingHorizontal: 20, gap: 14 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <T style={{ flexShrink: 1 }}>{batch ? (inBatch.length ? w.today.about(gradesOf(inBatch), inBatch.length) : batch) : ""}</T>
              <Key variant="text" label={w.today.changeBatch} onPress={() => setChoosing(true)} />
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={w.today.typeNote} onPress={() => router.push({ pathname: "/capture", params: noteParams })}>
              <RuledPaper step={36} shift={6} margin={42} style={{ minHeight: 110, borderRadius: 16, borderWidth: 1, borderColor: c.hairline }}>
                <T color="softInk" style={{ fontFamily: readingFont(locale), fontSize: 19, lineHeight: 36, paddingLeft: 56, paddingRight: 16 }}>
                  {w.today.example}
                </T>
              </RuledPaper>
            </Pressable>
            <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
              <Key size="big" icon={Mic} label={w.today.say} onPress={() => router.push({ pathname: "/say", params: noteParams })} style={{ flexGrow: 1, flexBasis: "100%" }} />
              <Key variant="secondary" icon={PenLine} label={w.today.type} onPress={() => router.push({ pathname: "/capture", params: noteParams })} style={{ flex: 1 }} />
              <Key variant="secondary" icon={Camera} label={w.today.photo} onPress={() => router.push({ pathname: "/photo", params: noteParams })} style={{ flex: 1 }} />
            </View>
          </View>
          {questions.length > 0 && (
            <View style={{ marginTop: 10 }}>
              <View style={{ paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 48 }}>
                <T v="section" style={{ fontSize: 22, lineHeight: 30 }}>
                  {w.today.questions(questions.length)}
                </T>
                {questions.length > 2 && <Key variant="text" label={w.today.seeAll(questions.length)} onPress={() => router.push("/questions")} />}
              </View>
              {questions.slice(0, 2).map((q, i) => (
                <QuestionRow key={q.id} question={q} last={i === Math.min(questions.length, 2) - 1} />
              ))}
            </View>
          )}
          {firstNote && (
            <View style={{ paddingHorizontal: 20, paddingTop: 20, gap: 4 }}>
              <T v="section" style={{ fontSize: 22, lineHeight: 30 }}>
                {w.today.firstWeek}
              </T>
              <T>{w.today.firstWeekHelp}</T>
            </View>
          )}
          {me.lastBackupAt !== null && Date.now() - Date.parse(me.lastBackupAt) > MONTH_MS && (
            <Key variant="text" label={w.today.backupDue} onPress={() => router.push("/settings/backup")} style={{ marginHorizontal: 20, marginTop: 8 }} />
          )}
          <View style={{ flex: 1, minHeight: 20 }} />
          <Pressable accessibilityRole="button" onPress={messages}>
            <View style={{ paddingHorizontal: 20, paddingBottom: 6, flexDirection: "row", alignItems: "center", gap: 8 }}>
              <T style={{ flex: 1, fontFamily: font.semi }}>{w.today.haveNotes(withNotes, students.length)}</T>
              <T v="second">{w.today.messagesOn(w.common.weekdays[me.reportDay])}</T>
              <ChevronRight size={18} color={c.softInk} />
            </View>
            <Bridge line={false} total={students.length} done={withNotes} label={w.today.haveNotes(withNotes, students.length)} />
          </Pressable>
        </>
      )}
      <BatchSheet open={choosing} onClose={() => setChoosing(false)} students={students} timezone={me.timezone} current={batch} onPick={(b) => router.setParams({ batch: b ?? "" })} />
    </Screen>
  );
}
