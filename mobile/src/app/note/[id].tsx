import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { TextInput, View } from "react-native";
import type { NoteDetail, NoteLine } from "@/lib/mobile/contract";
import { Bridge } from "~/components/bridge";
import { OrangeBand } from "~/components/bubble";
import { Hairline, Tile } from "~/components/field";
import { Key } from "~/components/key";
import { NoteQuote, RuledPaper } from "~/components/paper";
import { Problem, Screen, TaskBar, Waiting } from "~/components/screen";
import { Sheet, SheetBody } from "~/components/sheet";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { call, retryNote } from "~/lib/api";
import { noteFacts } from "~/lib/note-facts";
import { useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";
import { font, useColors } from "~/theme";

const JUST_NOW_MS = 10 * 60_000;
const ENGINE = ["provider_unreachable", "model_missing"];
const NO_ANSWER = ["timeout", "quota", "provider_error"];

export default function Note() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: note, failure, refetch } = useQuery("note", [id]);
  const reading = note ? note.status !== "processed" && note.status !== "failed" : false;
  // The laptop picks a note up by itself once its AI is back.
  const waiting = note?.status === "failed" && ENGINE.includes(note.errorCode ?? "");
  useEffect(() => {
    if (!reading && !waiting) return;
    const timer = setInterval(() => void refetch(), reading ? 2000 : 5000);
    return () => clearInterval(timer);
  }, [reading, waiting, refetch]);

  if (!note) return <Waiting failure={failure} gone={note === null} onRetry={() => void refetch()} />;
  const done = () => router.dismissTo("/");
  if (reading) return <Reading note={note} failure={failure} refetch={refetch} done={done} />;
  if (note.status === "failed") return <Failed note={note} refetch={refetch} done={done} />;
  return <Read note={note} refetch={refetch} done={done} />;
}

type Props = { note: NoteDetail; refetch: () => Promise<void>; done: () => void };

function Reading({ note, failure, refetch, done }: Props & { failure: ReturnType<typeof useQuery>["failure"] }) {
  const w = useWords();
  const dates = useDates();
  return (
    <Screen top={<TaskBar close onBack={done} />} dock={<Key size="big" label={w.common.done} onPress={done} />}>
      <View accessibilityLiveRegion="polite" style={{ paddingHorizontal: 20, gap: 16 }}>
        <T v="title">{w.note.reading}</T>
        <NoteQuote text={note.text} caption={[dates.medium(note.classDate), note.batch].filter(Boolean).join(", ")} />
        <T>{w.note.canClose}</T>
      </View>
      {failure && <Problem failure={failure} onRetry={() => void refetch()} />}
    </Screen>
  );
}

function Failed({ note, refetch, done }: Props) {
  const w = useWords();
  const c = useColors();
  const { act, busy } = useAct();
  const [text, setText] = useState<string | null>(null);
  const code = note.errorCode;
  const engine = ENGINE.includes(code ?? "");
  const local = code === "timeout" ? w.note.timeout : code === "model_missing" ? w.note.modelMissing(note.readingModel) : code === "provider_unreachable" ? w.note.engineOff : w.note.unclear;
  const why = !note.cloud ? local : code === "provider_unreachable" ? w.note.cloudOff(note.cloud) : code === "model_missing" ? w.note.cloudModel(note.cloud, note.readingModel) : NO_ANSWER.includes(code ?? "") ? w.note.cloudBusy(note.cloud) : w.note.unclear;
  const retry = (alternate: boolean) =>
    void act(async () => {
      await retryNote(note.id, alternate);
      await refetch();
      return { ok: true, data: null };
    });
  if (text !== null)
    return (
      <Screen
        top={<TaskBar close onBack={() => setText(null)} />}
        dock={
          <Key
            size="big"
            label={busy ? w.common.saving : w.note.saveAndRead}
            disabled={busy || !text.trim()}
            onPress={() =>
              void act(() => call("editNote", note.id, text)).then(async (ok) => {
                if (!ok) return;
                await refetch();
                setText(null);
              })
            }
          />
        }
      >
        <T v="title" style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
          {w.note.edit}
        </T>
        <RuledPaper step={42} shift={6} margin={48} style={{ minHeight: 380 }}>
          <TextInput accessibilityLabel={w.capture.label} multiline scrollEnabled={false} autoFocus value={text} onChangeText={setText} maxLength={10_000} selectionColor={c.ocean} style={{ minHeight: 378, paddingTop: 2, paddingBottom: 0, paddingLeft: 64, paddingRight: 20, fontFamily: font.reading, fontSize: 22, lineHeight: 42, color: c.ink, textAlignVertical: "top", includeFontPadding: false }} />
        </RuledPaper>
      </Screen>
    );
  return (
    <Screen
      top={<TaskBar close onBack={done} />}
      dock={
        <>
          <Key size="big" label={engine ? w.note.tryNow : w.common.tryAgain} disabled={busy} onPress={() => retry(false)} />
          <Key variant="text" label={w.common.done} onPress={done} />
        </>
      }
    >
      <T v="title" style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
        {w.note.failed}
      </T>
      <OrangeBand title={why} />
      <View style={{ padding: 20, gap: 12 }}>
        <NoteQuote text={note.text} />
        {note.alternate && <Key variant="secondary" label={note.alternate.faster ? w.note.tryFaster : w.note.tryOther} disabled={busy} onPress={() => retry(true)} />}
        {!engine && <Key variant="secondary" label={w.note.edit} disabled={busy} onPress={() => setText(note.text)} />}
      </View>
    </Screen>
  );
}

function Read({ note, refetch, done }: Props) {
  const w = useWords();
  const c = useColors();
  const router = useRouter();
  const { act, busy } = useAct();
  const justSaved = Date.now() - Date.parse(note.createdAt) < JUST_NOW_MS;
  const [fixing, setFixing] = useState<NoteLine | null>(null);
  const ask = (id: string) => router.push({ pathname: "/question/[id]", params: { id, from: "note" } });
  const reopen = (line: NoteLine) => act(() => call("undoResolve", line.id));

  return (
    <Screen
      top={<TaskBar close onBack={done} />}
      onRefresh={refetch}
      dock={
        <>
          <Key size="big" label={w.common.done} onPress={done} />
          <Key variant="text" label={w.note.another} onPress={() => router.replace(note.batch ? { pathname: "/capture", params: { batch: note.batch } } : "/capture")} />
        </>
      }
    >
      <T v="title" style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
        {w.note.saved}
      </T>
      {!note.lines.length && (
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <T>{w.note.nobody}</T>
          <NoteQuote text={note.text} />
        </View>
      )}
      {note.lines.map((line) => {
        const facts = noteFacts(w, line.payload);
        const waiting = line.state === "waiting";
        return (
          <View key={line.id} style={{ backgroundColor: waiting ? c.orangeBand : undefined, borderBottomWidth: 1, borderBottomColor: c.hairline, paddingHorizontal: 20, paddingVertical: 10, flexDirection: "row", gap: 12, opacity: line.state === "ignored" ? 0.7 : 1 }}>
            <Tile name={line.label || "?"} tone={waiting ? "orangeMark" : "clay"} />
            <View style={{ flex: 1 }}>
              <T v="row">{line.label || w.note.noOne}</T>
              {(facts.length ? facts : [line.payload.source_span || w.note.nothing]).map((f, i) => (
                <T key={i} v="second" color={waiting ? "orangeText" : "softInk"}>
                  {f}
                </T>
              ))}
              {line.state === "ignored" && <T v="second">{w.note.leftOut}</T>}
            </View>
            {note.weekOpen && (
              <Key
                size="small"
                variant={waiting ? "secondary" : "text"}
                label={waiting ? w.note.answer : line.state === "ignored" ? w.note.putBack : w.note.fix}
                a11y={`${waiting ? w.note.answer : line.state === "ignored" ? w.note.putBack : w.note.fix}, ${line.label}`}
                disabled={busy}
                onPress={() => {
                  if (waiting) ask(line.id);
                  else if (line.state === "ignored") void reopen(line).then((ok) => ok && refetch());
                  else setFixing(line);
                }}
              />
            )}
          </View>
        );
      })}
      <View style={{ flex: 1, minHeight: 24 }} />
      <View style={{ paddingHorizontal: 20, paddingBottom: 6, flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
        <T style={{ fontFamily: font.semi, flexShrink: 1 }}>{w.today.haveNotes(note.week.done, note.week.total)}</T>
        {justSaved && <T v="second">{w.note.fresh(note.week.fresh)}</T>}
      </View>
      <Bridge total={note.week.total} done={note.week.done} fresh={justSaved ? note.week.fresh : 0} label={w.today.haveNotes(note.week.done, note.week.total)} />
      <Sheet open={fixing !== null} onClose={() => setFixing(null)} title={w.note.fixTitle(fixing?.label ?? "")}>
        <SheetBody>
          {fixing && <NoteQuote text={fixing.payload.source_span} />}
          <Key
            variant="secondary"
            label={w.note.fixWho}
            disabled={busy}
            onPress={() => {
              const line = fixing!;
              void reopen(line).then((ok) => {
                if (!ok) return;
                setFixing(null);
                ask(line.id);
              });
            }}
          />
          <Key
            variant="secondary"
            label={w.note.fixLeaveOut}
            disabled={busy}
            onPress={() => {
              const line = fixing!;
              void reopen(line)
                .then((ok) => ok && act(() => call("resolveEntry", line.id, { ignore: true })))
                .then(() => refetch())
                .then(() => setFixing(null));
            }}
          />
          <Hairline />
          <Key variant="text" label={w.common.cancel} onPress={() => setFixing(null)} />
        </SheetBody>
      </Sheet>
    </Screen>
  );
}
