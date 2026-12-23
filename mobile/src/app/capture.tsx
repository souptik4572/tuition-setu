import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, TextInput, View, type TextInputInstance } from "react-native";
import { todayIn } from "@/lib/util/dates";
import { BatchSheet } from "~/components/batch-sheet";
import { Choice, Choices, Hairline } from "~/components/field";
import { Key } from "~/components/key";
import { NotSaved } from "~/components/not-saved";
import { RuledPaper } from "~/components/paper";
import { Screen, TaskBar } from "~/components/screen";
import { Sheet, SheetBody } from "~/components/sheet";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import type { FailureKind } from "~/lib/api";
import { parseBatch } from "~/lib/class-time";
import { mentioned } from "~/lib/mentions";
import { usePref } from "~/lib/prefs";
import { useQuery } from "~/lib/query";
import { saveNote } from "~/lib/save-note";
import { toDate, toYmd } from "~/lib/ymd";
import { font, useColors } from "~/theme";

export default function Capture() {
  const w = useWords();
  const c = useColors();
  const dates = useDates();
  const router = useRouter();
  const params = useLocalSearchParams<{ batch?: string; about?: string }>();
  const [text, setText] = usePref("noteDraft");
  const { data: today } = useQuery("today", []);
  const timezone = today?.me.timezone ?? "Asia/Kolkata";
  const day = todayIn(timezone);
  const [batch, setBatch] = useState<string | null>(params.batch ?? null);
  const [classDate, setClassDate] = useState(day);
  const [open, setOpen] = useState<"batch" | "date" | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<{ message: string } | { failure: FailureKind } | null>(null);
  const field = useRef<TextInputInstance>(null);

  const students = today?.students ?? [];
  const about = students.find((s) => s.id === params.about);
  const started = useRef(false);
  useEffect(() => {
    if (!about || started.current) return;
    started.current = true;
    const first = about.fullName.trim().split(/\s+/)[0];
    if (!mentioned(text, [about]).size) setText(text.trim() ? `${text.trimEnd()}\n${first} ` : `${first} `);
    if (!params.batch) setBatch(about.batch);
  }, [about, params.batch, setText, text]);

  const inBatch = batch ? students.filter((s) => s.batch === batch) : [];
  const found = mentioned(text, inBatch);
  const time = batch ? parseBatch(batch) : null;

  const pickDate = () => {
    if (Platform.OS !== "android") return setOpen("date");
    DateTimePickerAndroid.open({ value: toDate(classDate), maximumDate: toDate(day), onValueChange: (_, date) => setClassDate(toYmd(date)) });
  };
  const save = async () => {
    setBusy(true);
    setProblem(null);
    const result = await saveNote({ text, batch, classDate });
    setBusy(false);
    if (!("noteId" in result)) return setProblem(result);
    setText("");
    router.replace(`/note/${result.noteId}`);
  };

  return (
    <Screen
      top={
        <TaskBar
          close
          text={time ? w.capture.batch(time.clock) : (batch ?? w.capture.chooseBatch)}
          onText={() => setOpen("batch")}
          right={
            <Pressable accessibilityRole="button" accessibilityLabel={`${w.capture.classDate}, ${dates.medium(classDate)}`} onPress={pickDate} style={{ minHeight: 44, justifyContent: "center" }}>
              <T color="ocean">{dates.medium(classDate)}</T>
            </Pressable>
          }
        />
      }
      dock={
        <>
          <T v="second" style={{ textAlign: "center" }}>
            {w.capture.anyWay}
          </T>
          <Key size="big" label={busy ? w.common.saving : w.capture.save} disabled={busy || !text.trim()} onPress={() => void save()} />
        </>
      }
    >
      {problem && <NotSaved problem={problem} />}
      <Hairline />
      <RuledPaper step={42} shift={6} margin={48} style={{ minHeight: 380 }}>
        <TextInput
          ref={field}
          accessibilityLabel={w.capture.label}
          multiline
          scrollEnabled={false}
          autoFocus
          value={text}
          onChangeText={setText}
          maxLength={10_000}
          autoCorrect={false}
          selectionColor={c.ocean}
          style={{ flex: 1, minHeight: 378, paddingTop: 2, paddingBottom: 0, paddingLeft: 64, paddingRight: 20, fontFamily: font.reading, fontSize: 22, lineHeight: 42, color: c.ink, textAlignVertical: "top", includeFontPadding: false }}
        />
      </RuledPaper>
      <Hairline />
      {inBatch.length > 0 && (
        <View style={{ paddingHorizontal: 20, paddingTop: 12, gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
            <T v="label" style={{ flexShrink: 1 }}>
              {w.capture.mentioned(found.size, inBatch.length)}
            </T>
            <T v="second">{w.capture.tapToAdd}</T>
          </View>
          <Choices>
            {inBatch.map((s) => {
              const first = s.fullName.trim().split(/\s+/)[0];
              return (
                <Choice
                  key={s.id}
                  role="button"
                  check
                  label={first}
                  chosen={found.has(s.id)}
                  onPress={() => {
                    if (!found.has(s.id)) setText(text.trim() ? `${text.trimEnd()}\n${first} ` : `${first} `);
                    field.current?.focus();
                  }}
                />
              );
            })}
          </Choices>
        </View>
      )}
      <BatchSheet open={open === "batch"} onClose={() => setOpen(null)} students={students} timezone={timezone} current={batch} onPick={setBatch} />
      <Sheet open={open === "date"} onClose={() => setOpen(null)} title={w.capture.classDate}>
        <SheetBody>
          <DateTimePicker mode="date" display="inline" value={toDate(classDate)} maximumDate={toDate(day)} onValueChange={(_, date) => setClassDate(toYmd(date))} />
          <Key variant="secondary" label={w.common.done} onPress={() => setOpen(null)} />
        </SheetBody>
      </Sheet>
    </Screen>
  );
}
