import { useLocalSearchParams, useRouter } from "expo-router";
import { ExpoSpeechRecognitionModule as Speech, useSpeechRecognitionEvent } from "expo-speech-recognition";
import { Mic, Square } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Platform, Text, View } from "react-native";
import type { Language } from "@/lib/mobile/contract";
import { LANGUAGE_LABEL } from "@/lib/schemas/common";
import { normalizeName } from "@/lib/util/text";
import { OrangeBand } from "~/components/bubble";
import { Choice, Choices, Hairline } from "~/components/field";
import { Key } from "~/components/key";
import { NotSaved } from "~/components/not-saved";
import { RuledPaper } from "~/components/paper";
import { Screen, TaskBar } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import type { FailureKind } from "~/lib/api";
import { getPref, setPref } from "~/lib/prefs";
import { useQuery } from "~/lib/query";
import { saveNote } from "~/lib/save-note";
import { readingFont, useColors } from "~/theme";

const LOCALE: Record<Language, string> = { en: "en-IN", bn: "bn-IN", hi: "hi-IN" };

// Older Android ignores "on this phone only" and may send the voice to a server, so it isn't used there.
const onDevice = () => (Platform.OS === "ios" || Number(Platform.Version) >= 33) && Speech.supportsOnDeviceRecognition();

async function installed(language: Language): Promise<"yes" | "download" | "no"> {
  if (!onDevice()) return "no";
  if (Platform.OS === "ios") return "yes";
  const { locales, installedLocales } = await Speech.getSupportedLocales({}).catch(() => ({ locales: [], installedLocales: [] }));
  const has = (list: string[]) => list.some((l) => l.replace("_", "-").toLowerCase() === LOCALE[language].toLowerCase());
  return has(installedLocales) ? "yes" : has(locales) ? "download" : "no";
}

export default function Say() {
  const w = useWords();
  const c = useColors();
  const router = useRouter();
  const { batch } = useLocalSearchParams<{ batch?: string }>();
  const { data: today } = useQuery("today", []);
  const [language, setLanguage] = useState<Language>(getPref("locale"));
  const [can, setCan] = useState<"yes" | "download" | "no" | null>(null);
  const [listening, setListening] = useState(false);
  const [said, setSaid] = useState("");
  const [now, setNow] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [notSaved, setNotSaved] = useState<{ message: string } | { failure: FailureKind } | null>(null);
  const [saving, setSaving] = useState(false);
  const [then, setThen] = useState<"save" | "check" | null>(null);

  useEffect(() => {
    let current = true;
    setCan(null);
    void installed(language).then((answer) => current && setCan(answer));
    return () => {
      current = false;
    };
  }, [language]);
  useEffect(() => () => Speech.abort(), []);

  useSpeechRecognitionEvent("result", (event) => {
    const words = event.results[0]?.transcript.trim() ?? "";
    if (!event.isFinal) return setNow(words);
    setSaid((before) => [before, words].filter(Boolean).join(". "));
    setNow("");
  });
  useSpeechRecognitionEvent("error", (event) => {
    if (event.error === "aborted" || event.error === "no-speech" || event.error === "speech-timeout") return;
    setThen(null);
    if (event.error === "language-not-supported" || event.error === "service-not-allowed") setCan("no");
    else setProblem(event.error === "not-allowed" ? w.say.denied : w.say.failed);
  });
  useSpeechRecognitionEvent("end", () => setListening(false));

  const start = async () => {
    setProblem(null);
    if (!(await Speech.requestPermissionsAsync()).granted) return setProblem(w.say.denied);
    setListening(true);
    Speech.start({ lang: LOCALE[language], interimResults: true, continuous: true, requiresOnDeviceRecognition: true, addsPunctuation: true, contextualStrings: today?.students.flatMap((s) => [s.fullName, ...s.aliases]).slice(0, 100) });
  };

  const text = [said, now].filter(Boolean).join(". ");
  // Finishing waits for the recogniser's last words, which arrive after it's asked to stop.
  useEffect(() => {
    if (!then || listening) return;
    setThen(null);
    if (!text) return;
    if (then === "check") {
      const kept = getPref("noteDraft").trimEnd();
      setPref("noteDraft", kept ? `${kept}\n${text}` : text);
      return router.replace({ pathname: "/capture", params: batch ? { batch } : {} });
    }
    setSaving(true);
    void saveNote({ text, batch: batch ?? null }).then((result) => {
      if ("noteId" in result) return router.replace(`/note/${result.noteId}`);
      const kept = getPref("noteDraft").trimEnd();
      setPref("noteDraft", kept ? `${kept}\n${text}` : text);
      setSaid("");
      setSaving(false);
      setNotSaved(result);
    });
  }, [then, listening, text, batch, router]);
  const finish = (next: "save" | "check") => {
    setThen(next);
    if (listening) Speech.stop();
  };

  const names = new Set((today?.students ?? []).flatMap((s) => [s.fullName.trim().split(/\s+/)[0], s.messageName, ...s.aliases]).map(normalizeName).filter(Boolean));
  const pieces = (s: string) => s.split(/(\s+)/).map((word, i) => (names.has(normalizeName(word)) ? <Text key={i} style={{ textDecorationLine: "underline", textDecorationColor: c.sky }}>{word}</Text> : word));

  return (
    <Screen
      top={<TaskBar close text={batch} />}
      dock={
        <>
          <T v="second" style={{ textAlign: "center" }}>
            {listening ? w.say.listening : w.say.ready}
          </T>
          {text ? (
            <>
              <Key size="big" icon={Square} label={saving || then === "save" ? w.common.saving : w.say.stop} disabled={saving || then !== null} onPress={() => finish("save")} />
              <Key variant="text" label={w.say.toNote} disabled={saving || then !== null} onPress={() => finish("check")} />
            </>
          ) : listening ? (
            <Key size="big" variant="secondary" label={w.common.cancel} onPress={() => Speech.abort()} />
          ) : can === "no" ? (
            <Key size="big" label={w.today.typeNote} onPress={() => router.replace({ pathname: "/capture", params: batch ? { batch } : {} })} />
          ) : (
            <Key size="big" icon={Mic} label={w.say.start} disabled={can !== "yes"} onPress={() => void start()} />
          )}
        </>
      }
    >
      <View style={{ paddingHorizontal: 20, gap: 16, paddingBottom: 16 }}>
        <T v="title">{w.say.title}</T>
        <View style={{ gap: 8 }}>
          <T v="label">{w.say.language}</T>
          <Choices>
            {(["bn", "en", "hi"] as const).map((l) => (
              <Choice key={l} label={LANGUAGE_LABEL[l]} chosen={language === l} onPress={() => !listening && setLanguage(l)} />
            ))}
          </Choices>
        </View>
      </View>
      {can === "no" && (
        <OrangeBand title={w.say.unavailable(LANGUAGE_LABEL[language])}>
          <T color="orangeText">{w.say.unavailableHelp}</T>
        </OrangeBand>
      )}
      {can === "download" && (
        <OrangeBand title={w.say.unavailable(LANGUAGE_LABEL[language])}>
          <Key
            variant="secondary"
            label={w.say.download(LANGUAGE_LABEL[language])}
            onPress={() => {
              setProblem(w.say.downloading);
              void Speech.androidTriggerOfflineModelDownload({ locale: LOCALE[language] })
                .then(() => installed(language))
                .then(setCan, () => setProblem(w.say.failed));
            }}
          />
        </OrangeBand>
      )}
      {!!problem && <OrangeBand title={problem} />}
      {notSaved && (
        <>
          <NotSaved problem={notSaved} />
          <Key variant="secondary" label={w.today.typeNote} onPress={() => router.replace({ pathname: "/capture", params: batch ? { batch } : {} })} style={{ margin: 20 }} />
        </>
      )}
      <Hairline />
      <RuledPaper step={42} shift={6} margin={48} style={{ minHeight: 260 }}>
        <T accessibilityLiveRegion="polite" style={{ fontFamily: readingFont(language), fontSize: 22, lineHeight: 42, paddingTop: 2, paddingLeft: 64, paddingRight: 20 }}>
          {pieces(said)}
          {!!said && !!now && ". "}
          <Text style={{ color: c.softInk }}>{pieces(now)}</Text>
        </T>
      </RuledPaper>
      <Hairline />
    </Screen>
  );
}
