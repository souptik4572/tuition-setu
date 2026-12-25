import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Field } from "~/components/field";
import { Key } from "~/components/key";
import { Screen, TaskBar, Waiting } from "~/components/screen";
import { SecretEntry } from "~/components/secret-entry";
import { T } from "~/components/text";
import { toast } from "~/components/toast";
import { useWords } from "~/i18n";
import { call, setNoWorkspace, setToken } from "~/lib/api";
import { setPref } from "~/lib/prefs";
import { clearCache, useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";
import { stopWriting } from "~/lib/writer";

export default function DeleteAll() {
  const w = useWords();
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const { data: hello, failure, refetch } = useQuery("hello", []);
  const { data: me } = useQuery("me", []);
  const [name, setName] = useState("");
  const { act, busy } = useAct();
  if (!hello || !me) return <Waiting failure={failure} onRetry={() => void refetch()} />;
  if (!sure)
    return (
      <Screen
        top={<TaskBar />}
        dock={
          <>
            <Key size="big" variant="danger" label={w.settings.deleteAllContinue} onPress={() => setSure(true)} />
            <Key variant="text" label={w.common.cancel} onPress={() => router.back()} />
          </>
        }
      >
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <T v="title">{w.settings.deleteAllTitle}</T>
          <T>{w.settings.deleteAllHelp}</T>
        </View>
      </Screen>
    );
  if (hello.hosted) {
    const right = name.trim() === me.workspace;
    const remove = async () => {
      if (!(await act(() => call("deleteEverything", me.workspace)))) return;
      stopWriting();
      setPref("noteDraft", "");
      clearCache();
      setNoWorkspace(true);
    };
    return (
      <Screen top={<TaskBar onBack={() => setSure(false)} />} dock={<Key size="big" variant="danger" label={w.settings.deleteAll} disabled={busy || !right} onPress={() => void remove()} />}>
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <T v="title">{w.settings.deleteAllName(me.workspace)}</T>
          <Field accessibilityLabel={w.settings.deleteAllName(me.workspace)} value={name} onChangeText={setName} autoCapitalize="none" autoCorrect={false} />
        </View>
      </Screen>
    );
  }
  return (
    <Screen top={<TaskBar onBack={() => setSure(false)} />}>
      <View style={{ paddingHorizontal: 20, gap: 12 }}>
        <T v="title">{hello.kind === "pin" ? w.settings.deleteAllPin : w.settings.deleteAllPassphrase}</T>
        <SecretEntry
          kind={hello.kind}
          lockedForMs={hello.lockedForMs}
          label={w.settings.deleteAll}
          danger
          check={async (secret) => {
            const result = await call("deleteEverything", secret);
            if (!result.ok) {
              toast(result.error.message);
              return null;
            }
            if (!("deleted" in result.data)) return result.data;
            stopWriting();
            setPref("noteDraft", "");
            setPref("appLock", false);
            await setToken(null);
            return null;
          }}
        />
      </View>
    </Screen>
  );
}
