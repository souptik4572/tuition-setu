import { useLocalSearchParams, useRouter } from "expo-router";
import { View } from "react-native";
import type { Me, SettingKey } from "@/lib/mobile/contract";
import { LANGUAGE_LABEL } from "@/lib/schemas/common";
import { RadioRow } from "~/components/field";
import { Screen, TaskBar, Waiting } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import type { Words } from "~/i18n/en";
import { call } from "~/lib/api";
import { usePref } from "~/lib/prefs";
import { useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";

type Option = { value: string | number | boolean; label: string; second?: string; language?: string };

function choices(w: Words, key: string, me: Me): { title: string; help?: string; now: Option["value"]; options: Option[] } | null {
  switch (key) {
    case "tone":
      return { title: w.settings.tone, now: me.tone, options: (["warm", "neutral", "formal"] as const).map((t) => ({ value: t, label: w.settings.tones[t], second: w.settings.toneExamples[t] })) };
    case "reportDay":
      return { title: w.settings.messageDay, now: me.reportDay, options: w.common.weekdays.map((label, value) => ({ value, label })) };
    case "includeFeeReminders":
      return { title: w.settings.fees, help: w.settings.feesHelp, now: me.includeFeeReminders, options: [{ value: true, label: w.settings.feesAsk }, { value: false, label: w.settings.off }] };
    case "defaultLanguage":
      return { title: w.settings.parentsRead, now: me.defaultLanguage, options: (["en", "bn", "hi"] as const).map((l) => ({ value: l, label: LANGUAGE_LABEL[l], language: l })) };
  }
  return null;
}

/** One setting as a list to tap. It saves at once. */
export default function Setting() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const w = useWords();
  const router = useRouter();
  const { act, busy } = useAct();
  const [theme, setTheme] = usePref("theme");
  const { data: me, failure, refetch } = useQuery("me", []);

  if (key === "theme")
    return (
      <Screen top={<TaskBar />}>
        <T v="title" style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
          {w.settings.appearance}
        </T>
        {(["phone", "light", "dark"] as const).map((t) => (
          <RadioRow key={t} label={w.settings.themes[t]} chosen={theme === t} onPress={() => setTheme(t)} />
        ))}
      </Screen>
    );

  const setting = me && choices(w, key, me);
  if (!setting) return <Waiting failure={failure} onRetry={() => void refetch()} />;
  return (
    <Screen top={<TaskBar />}>
      <View style={{ paddingHorizontal: 20, paddingBottom: 12, gap: 6 }}>
        <T v="title">{setting.title}</T>
        {!!setting.help && <T>{setting.help}</T>}
      </View>
      {setting.options.map((o) => (
        <RadioRow
          key={String(o.value)}
          label={o.label}
          second={o.second}
          language={o.language}
          chosen={setting.now === o.value}
          onPress={() => {
            if (!busy) void act(() => call("updateSetting", key as SettingKey, o.value)).then((ok) => ok && router.back());
          }}
        />
      ))}
    </Screen>
  );
}
