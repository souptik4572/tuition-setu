import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { AiCheckView } from "~/components/ai-check";
import { Row } from "~/components/field";
import { Key } from "~/components/key";
import { Screen } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { call } from "~/lib/api";
import { setPref, usePref } from "~/lib/prefs";
import { useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";

/** The last two steps of setting up, once there's an account to save them in. */
export default function FinishSetup() {
  const w = useWords();
  const router = useRouter();
  const [hosted] = usePref("hosted");
  const [step, setStep] = useState<"ai" | "students">(hosted ? "students" : "ai");
  const { data, refetch } = useQuery("roster", []);
  const { act, busy } = useAct();
  const finish = () => {
    setPref("finishSetup", false);
    router.replace("/");
  };
  const top = (
    <View style={{ minHeight: 48, paddingHorizontal: 20, alignItems: "flex-end", justifyContent: "center" }}>
      <T color="softInk">{w.setup.step(step === "ai" || hosted ? 3 : 4)}</T>
    </View>
  );
  if (step === "ai")
    return (
      <Screen top={top} dock={<Key size="big" label={w.setup.continue} onPress={() => setStep("students")} />}>
        <View style={{ gap: 16 }}>
          <T v="title" style={{ paddingHorizontal: 20 }}>
            {w.setup.aiTitle}
          </T>
          <AiCheckView role="owner" />
        </View>
      </Screen>
    );
  const students = data?.active ?? [];
  const add = () => router.push("/add-student");
  const loadSample = async () => {
    if (await act(() => call("loadSampleStudents"))) await refetch();
  };
  return (
    <Screen
      top={top}
      dock={
        students.length ? (
          <>
            <Key size="big" label={w.common.done} onPress={finish} />
            <Key variant="text" label={w.setup.another} onPress={add} />
          </>
        ) : (
          <>
            <Key size="big" label={w.students.add} disabled={busy} onPress={add} />
            {hosted && data && <Key variant="secondary" label={w.onboarding.sample} disabled={busy} onPress={() => void loadSample()} />}
            <Key variant="text" label={w.setup.later} onPress={finish} />
          </>
        )
      }
    >
      <View style={{ paddingHorizontal: 20, gap: 12, paddingBottom: 12 }}>
        <T v="title">{w.setup.studentsTitle}</T>
        <T>{w.setup.studentsHelp}</T>
        {hosted && !students.length && <T>{w.onboarding.sampleHelp}</T>}
      </View>
      {students.map((s) => (
        <Row key={s.id} name={s.fullName} second={w.common.classAndBatch(s.classGrade, s.batch)} />
      ))}
    </Screen>
  );
}
