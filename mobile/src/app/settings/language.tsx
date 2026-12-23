import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { LANGUAGE_LABEL } from "@/lib/schemas/common";
import { RadioRow } from "~/components/field";
import { Key } from "~/components/key";
import { Screen, TaskBar } from "~/components/screen";
import { T } from "~/components/text";
import { WORDS, useWords } from "~/i18n";
import { usePref } from "~/lib/prefs";

export default function LanguageSetting() {
  const w = useWords();
  const router = useRouter();
  const [locale, setLocale] = usePref("locale");
  const [chosen, setChosen] = useState(locale);
  return (
    <Screen
      top={<TaskBar />}
      dock={
        <Key
          size="big"
          label={WORDS[chosen].language.key[chosen](locale)}
          onPress={() => {
            setLocale(chosen);
            router.back();
          }}
        />
      }
    >
      <View style={{ paddingHorizontal: 20, paddingBottom: 12, gap: 6 }}>
        <T v="title">{w.language.title}</T>
        <T>{w.language.help}</T>
      </View>
      {(["en", "bn"] as const).map((l) => (
        <RadioRow key={l} large language={l} label={LANGUAGE_LABEL[l]} second={w.language.under[l]} chosen={chosen === l} onPress={() => setChosen(l)} />
      ))}
    </Screen>
  );
}
