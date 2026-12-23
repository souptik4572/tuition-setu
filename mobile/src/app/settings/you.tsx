import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import type { Me } from "@/lib/mobile/contract";
import { Field } from "~/components/field";
import { Key } from "~/components/key";
import { Screen, TaskBar, Waiting } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { call } from "~/lib/api";
import { useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";

export default function You() {
  const { data: me, failure, refetch } = useQuery("me", []);
  if (!me) return <Waiting failure={failure} onRetry={() => void refetch()} />;
  return <Form me={me} />;
}

function Form({ me }: { me: Me }) {
  const w = useWords();
  const router = useRouter();
  const { act, busy } = useAct();
  const [displayName, setDisplayName] = useState(me.displayName);
  const [signature, setSignature] = useState(me.signature);
  const save = async () => {
    if (await act(() => call("updateProfile", { displayName, signature }))) router.back();
  };
  return (
    <Screen top={<TaskBar />} dock={<Key size="big" label={busy ? w.common.saving : w.common.save} disabled={busy || !displayName.trim() || !signature.trim()} onPress={() => void save()} />}>
      <View style={{ paddingHorizontal: 20, gap: 20 }}>
        <T v="title">{w.settings.you}</T>
        <Field label={w.settings.name} value={displayName} onChangeText={setDisplayName} maxLength={80} />
        <Field label={w.settings.signOff} value={signature} onChangeText={setSignature} maxLength={80} help={w.settings.signOffHelp(signature.trim())} />
      </View>
    </Screen>
  );
}
