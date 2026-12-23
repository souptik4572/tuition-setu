import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import type { Me, RosterStudent } from "@/lib/mobile/contract";
import { Key } from "~/components/key";
import { Screen, TaskBar, Waiting } from "~/components/screen";
import { StudentBasics } from "~/components/student-form";
import { T } from "~/components/text";
import { toast } from "~/components/toast";
import { useWords } from "~/i18n";
import { call } from "~/lib/api";
import { useQuery } from "~/lib/query";
import { firstName, missingIn, type Draft } from "~/lib/student-draft";
import { useAct } from "~/lib/use-act";

export default function AddStudent() {
  const { batch } = useLocalSearchParams<{ batch?: string }>();
  const { data: me, failure, refetch } = useQuery("me", []);
  const { data: roster } = useQuery("roster", []);
  if (!me || !roster) return <Waiting failure={failure} onRetry={() => void refetch()} />;
  return <Form me={me} students={roster.active} batch={batch ?? null} />;
}

function Form({ me, students, batch }: { me: Me; students: RosterStudent[]; batch: string | null }) {
  const w = useWords();
  const router = useRouter();
  const { act, busy } = useAct();
  const [draft, setDraft] = useState<Draft>({ fullName: "", messageName: "", classGrade: "", batch, subjects: [], parentName: null, parentPhone: "", parentLanguage: me.defaultLanguage, nicknames: [], standingNotes: null, feesPending: false });
  const missing = missingIn(draft);
  const save = async () => {
    if (!(await act(() => call("createStudent", draft)))) return;
    toast(w.form.added(firstName(draft.fullName)));
    router.back();
  };
  return (
    <Screen top={<TaskBar close />} dock={<Key size="big" label={busy ? w.common.saving : missing ? w.form.need[missing] : w.form.add(firstName(draft.fullName))} disabled={busy || !!missing} onPress={() => void save()} />}>
      <View style={{ paddingHorizontal: 20, gap: 20 }}>
        <T v="title">{w.form.addTitle}</T>
        <StudentBasics draft={draft} set={(patch) => setDraft((d) => ({ ...d, ...patch }))} students={students} />
        <T v="second">{w.form.canWait}</T>
      </View>
    </Screen>
  );
}
