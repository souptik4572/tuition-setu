import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { AiCheckView } from "~/components/ai-check";
import { Row } from "~/components/field";
import { Key } from "~/components/key";
import { Screen } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { setPref } from "~/lib/prefs";
import { useQuery } from "~/lib/query";

/** The last two steps of setting up, once there's an account to save them in. */
export default function FinishSetup() {
  const w = useWords();
  const router = useRouter();
  const [step, setStep] = useState<"ai" | "students">("ai");
  const { data } = useQuery("roster", []);
  const finish = () => {
    setPref("finishSetup", false);
    router.replace("/");
  };
  const top = (
    <View style={{ minHeight: 48, paddingHorizontal: 20, alignItems: "flex-end", justifyContent: "center" }}>
      <T color="softInk">{w.setup.step(step === "ai" ? 3 : 4)}</T>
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
            <Key size="big" label={w.students.add} onPress={add} />
            <Key variant="text" label={w.setup.later} onPress={finish} />
          </>
        )
      }
    >
      <View style={{ paddingHorizontal: 20, gap: 12, paddingBottom: 12 }}>
        <T v="title">{w.setup.studentsTitle}</T>
        <T>{w.setup.studentsHelp}</T>
      </View>
      {students.map((s) => (
        <Row key={s.id} name={s.fullName} second={w.common.classAndBatch(s.classGrade, s.batch)} />
      ))}
    </Screen>
  );
}
