import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import type { Hello } from "@/lib/mobile/contract";
import { AppMark } from "~/components/app-mark";
import { Field } from "~/components/field";
import { Key } from "~/components/key";
import { Screen, TaskBar } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { setToken } from "~/lib/api";
import { getPref, setPref } from "~/lib/prefs";
import { serverUrl } from "~/lib/server-url";

export default function Connect() {
  const w = useWords();
  const router = useRouter();
  const before = getPref("server");
  const [typed, setTyped] = useState(before.replace(/^https?:\/\//, ""));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connect = async () => {
    const url = serverUrl(typed);
    if (!url) return setError(w.connect.bad);
    setBusy(true);
    setError(null);
    try {
      // Asked without the session, and before the address is saved, so a wrong one never sees the token.
      const response = await fetch(`${url}/api/mobile/hello`, { method: "POST", headers: { "content-type": "application/json" }, body: "[]", credentials: "omit", signal: AbortSignal.timeout?.(10_000) });
      const hello = (await response.json()) as Hello;
      if (!response.ok || typeof hello.setUp !== "boolean") throw new Error("not TuitionSetu");
      // A laptop keeps its session when the Wi-Fi gives it a new address. A hosted one belongs to one address only.
      if ((hello.hosted || getPref("hosted")) && url !== before) await setToken(null);
      setPref("hosted", hello.hosted === true);
      setPref("server", url);
      router.replace(hello.setUp ? "/" : "/setup");
    } catch {
      setError(`${w.common.cantReach}. ${w.common.cantReachHelp}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen top={before ? <TaskBar /> : undefined} dock={<Key size="big" label={busy ? w.connect.connecting : w.connect.connect} disabled={busy || !typed.trim()} onPress={() => void connect()} />}>
      <View style={{ paddingHorizontal: 20, paddingTop: before ? 2 : 28, gap: 16 }}>
        {!before && <AppMark />}
        <T v="title">{w.connect.title}</T>
        <T>{w.connect.help}</T>
        <View style={{ gap: 8 }}>
          {w.connect.steps.map((step, i) => (
            <T key={step}>{`${i + 1}. ${step}`}</T>
          ))}
        </View>
        <Field label={w.connect.label} placeholder={w.connect.placeholder} value={typed} onChangeText={setTyped} error={error} autoCapitalize="none" autoCorrect={false} keyboardType="url" returnKeyType="go" onSubmitEditing={() => void connect()} />
      </View>
    </Screen>
  );
}
