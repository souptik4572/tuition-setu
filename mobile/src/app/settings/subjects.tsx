import { X } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { Field, Hairline } from "~/components/field";
import { IconKey, Key } from "~/components/key";
import { Screen, TaskBar, Waiting } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { call } from "~/lib/api";
import { useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";

export default function Subjects() {
  const w = useWords();
  const { act, busy } = useAct();
  const [typed, setTyped] = useState("");
  const { data: me, failure, refetch } = useQuery("me", []);
  if (!me) return <Waiting failure={failure} onRetry={() => void refetch()} />;
  const save = async (subjects: string[]) => {
    if (await act(() => call("updateSetting", "subjects", subjects))) await refetch();
  };
  const name = typed.trim();
  const add = () => {
    if (!name || busy) return;
    setTyped("");
    if (!me.subjects.includes(name)) void save([...me.subjects, name]);
  };
  return (
    <Screen top={<TaskBar />}>
      <T v="title" style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
        {w.settings.subjects}
      </T>
      {me.subjects.map((s) => (
        <View key={s}>
          <View style={{ minHeight: 54, paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <T v="value">{s}</T>
            <IconKey icon={X} label={w.common.remove(s)} disabled={busy} onPress={() => void save(me.subjects.filter((o) => o !== s))} />
          </View>
          <Hairline />
        </View>
      ))}
      <View style={{ padding: 20, gap: 12 }}>
        <Field label={w.settings.addSubject} value={typed} onChangeText={setTyped} onSubmitEditing={add} submitBehavior="submit" returnKeyType="done" maxLength={40} />
        <Key label={w.common.add} disabled={busy || !name} onPress={add} />
      </View>
    </Screen>
  );
}
