import { View } from "react-native";
import { LANGUAGE_LABEL } from "@/lib/schemas/common";
import type { Language, Tone } from "@/lib/mobile/contract";
import { useWords } from "~/i18n";
import type { Words } from "~/i18n/en";
import { Choice, Choices, Field } from "./field";
import { MessagePreview } from "./message-preview";
import { T } from "./text";

export type Style = { name: string; called: number | "other" | null; other: string; tone: Tone; language: Language };
export const STYLE_START: Style = { name: "", called: null, other: "", tone: "warm", language: "bn" };

const calledAs = (w: Words, name: string) => w.setup.calledAs(name.trim().split(/\s+/)[0]);
const signatureOf = (w: Words, s: Style) => (s.called === "other" ? s.other.trim() : s.called === null ? "" : calledAs(w, s.name)[s.called]);

/** What's still missing, or the profile to set up with. */
export function profileOf(w: Words, s: Style) {
  const signature = signatureOf(w, s);
  const missing = !s.name.trim() ? w.setup.needName : !signature ? w.setup.needSignOff : null;
  return { missing, profile: { displayName: s.name.trim(), signature, subjects: [], defaultLanguage: s.language, tone: s.tone, reportDay: 0, includeFeeReminders: true } };
}

/** Who the teacher is and how their messages sound: a step of setting up, on a laptop or hosted. */
export function MessageStyle({ value, onChange }: { value: Style; onChange: (value: Style) => void }) {
  const w = useWords();
  const { name, called, other, tone, language } = value;
  const set = (patch: Partial<Style>) => onChange({ ...value, ...patch });
  return (
    <>
      <Field label={w.setup.yourName} value={name} onChangeText={(name) => set({ name })} autoComplete="name" maxLength={80} />
      {!!name.trim() && (
        <View style={{ gap: 8 }}>
          <T v="label">{w.setup.called}</T>
          <Choices>
            {calledAs(w, name).map((form, i) => (
              <Choice key={i} label={form} chosen={called === i} onPress={() => set({ called: i })} />
            ))}
            <Choice label={w.setup.somethingElse} chosen={called === "other"} onPress={() => set({ called: "other" })} />
          </Choices>
          {called === "other" && <Field label={w.setup.signOff} value={other} onChangeText={(other) => set({ other })} maxLength={80} autoFocus />}
        </View>
      )}
      <View style={{ gap: 8 }}>
        <T v="label">{w.setup.tone}</T>
        <Choices>
          {(["warm", "neutral", "formal"] as const).map((t) => (
            <Choice key={t} label={w.settings.tones[t]} chosen={tone === t} onPress={() => set({ tone: t })} />
          ))}
        </Choices>
      </View>
      <View style={{ gap: 8 }}>
        <T v="label">{w.setup.parentsRead}</T>
        <Choices>
          {(["bn", "en", "hi"] as const).map((l) => (
            <Choice key={l} label={LANGUAGE_LABEL[l]} chosen={language === l} onPress={() => set({ language: l })} />
          ))}
        </Choices>
      </View>
      <MessagePreview language={language} tone={tone} signature={signatureOf(w, value)} />
    </>
  );
}
