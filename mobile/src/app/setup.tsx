import { useState } from "react";
import { View } from "react-native";
import { LANGUAGE_LABEL } from "@/lib/schemas/common";
import { passphraseLength, PASSPHRASE_MIN, validateSecret } from "@/lib/schemas/secret";
import type { Language, Tone } from "@/lib/mobile/contract";
import { Bridge } from "~/components/bridge";
import { Choice, Choices, Field } from "~/components/field";
import { Key } from "~/components/key";
import { MessagePreview } from "~/components/message-preview";
import { PinPad } from "~/components/pin-pad";
import { Screen, TaskBar } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { call, setToken } from "~/lib/api";
import { setPref } from "~/lib/prefs";
import { useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";

export default function Setup() {
  const w = useWords();
  const { act, busy } = useAct();
  const { data: hello } = useQuery("hello", []);
  const [step, setStep] = useState<"welcome" | "sound" | "pin">("welcome");
  const [name, setName] = useState("");
  const [called, setCalled] = useState<number | "other" | null>(null);
  const [other, setOther] = useState("");
  const [tone, setTone] = useState<Tone>("warm");
  const [language, setLanguage] = useState<Language>("bn");
  const [kind, setKind] = useState<"pin" | "passphrase">("pin");
  const [first, setFirst] = useState("");
  const [value, setValue] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  const forms = w.setup.calledAs(name.trim().split(/\s+/)[0]);
  const signature = called === "other" ? other.trim() : called === null ? "" : forms[called];
  const missing = !name.trim() ? w.setup.needName : !signature ? w.setup.needSignOff : null;

  const finish = async (secret: string) => {
    const done = await act(() => call("setup", { displayName: name.trim(), signature, subjects: [], defaultLanguage: language, tone, reportDay: 0, includeFeeReminders: true }, { kind, value: secret }));
    if (!done) {
      setValue("");
      return setFirst("");
    }
    setPref("finishSetup", true);
    await setToken(done.data.token);
  };
  const onPin = (pin: string) => {
    setProblem(null);
    if (pin.length < 6) return setValue(pin);
    if (!first) {
      setValue("");
      return validateSecret({ kind: "pin", value: pin }) ? setProblem(w.setup.pinEasy) : setFirst(pin);
    }
    if (pin === first) {
      setValue(pin);
      return void finish(pin);
    }
    setValue("");
    setFirst("");
    setProblem(w.setup.pinDifferent);
  };

  if (step === "welcome")
    return (
      <Screen dock={<Key size="big" label={w.setup.start} onPress={() => setStep("sound")} />}>
        <View style={{ flex: 1, justifyContent: "center", gap: 24, paddingVertical: 24 }}>
          <Bridge finale total={14} done={14} label="TuitionSetu" />
          <View style={{ paddingHorizontal: 20, gap: 12 }}>
            <T v="headline">{w.setup.welcome}</T>
            <T style={{ fontSize: 17, lineHeight: 26 }}>{w.setup.welcomeHelp}</T>
            {hello && <T v="second">{hello.cloud ? w.setup.privateCloud(hello.cloud) : w.setup.private}</T>}
          </View>
        </View>
      </Screen>
    );

  if (step === "sound")
    return (
      <Screen top={<TaskBar onBack={() => setStep("welcome")} right={<T color="softInk">{w.setup.step(1)}</T>} />} dock={<Key size="big" label={missing ?? w.setup.continue} disabled={!!missing} onPress={() => setStep("pin")} />}>
        <View style={{ paddingHorizontal: 20, gap: 20 }}>
          <T v="title">{w.setup.soundTitle}</T>
          <Field label={w.setup.yourName} value={name} onChangeText={setName} autoComplete="name" maxLength={80} />
          {!!name.trim() && (
            <View style={{ gap: 8 }}>
              <T v="label">{w.setup.called}</T>
              <Choices>
                {forms.map((form, i) => (
                  <Choice key={i} label={form} chosen={called === i} onPress={() => setCalled(i)} />
                ))}
                <Choice label={w.setup.somethingElse} chosen={called === "other"} onPress={() => setCalled("other")} />
              </Choices>
              {called === "other" && <Field label={w.setup.signOff} value={other} onChangeText={setOther} maxLength={80} autoFocus />}
            </View>
          )}
          <View style={{ gap: 8 }}>
            <T v="label">{w.setup.tone}</T>
            <Choices>
              {(["warm", "neutral", "formal"] as const).map((t) => (
                <Choice key={t} label={w.settings.tones[t]} chosen={tone === t} onPress={() => setTone(t)} />
              ))}
            </Choices>
          </View>
          <View style={{ gap: 8 }}>
            <T v="label">{w.setup.parentsRead}</T>
            <Choices>
              {(["bn", "en", "hi"] as const).map((l) => (
                <Choice key={l} label={LANGUAGE_LABEL[l]} chosen={language === l} onPress={() => setLanguage(l)} />
              ))}
            </Choices>
          </View>
          <MessagePreview language={language} tone={tone} signature={signature} />
        </View>
      </Screen>
    );

  const short = PASSPHRASE_MIN - passphraseLength(value);
  return (
    <Screen
      top={<TaskBar onBack={() => setStep("sound")} right={<T color="softInk">{w.setup.step(2)}</T>} />}
      dock={kind === "passphrase" ? <Key size="big" label={busy ? w.setup.finishing : w.setup.finish} disabled={busy || short > 0} onPress={() => void finish(value)} /> : undefined}
    >
      <View style={{ paddingHorizontal: 20, gap: 16 }}>
        <T v="title">{kind === "passphrase" ? w.setup.passphrase : first ? w.setup.pinAgain : w.setup.pinTitle}</T>
        <T>{w.setup.pinHelp}</T>
        {kind === "pin" ? (
          <>
            <View accessibilityLiveRegion="polite">{!!problem && <T v="label" color="red">{problem}</T>}</View>
            <PinPad value={value} onChange={onPin} disabled={busy} />
          </>
        ) : (
          <Field label={w.setup.passphrase} secureTextEntry autoCapitalize="none" autoCorrect={false} value={value} onChangeText={setValue} help={value && short > 0 ? w.setup.passphraseMore(short) : w.setup.passphraseHelp} />
        )}
        <Key
          variant="text"
          label={kind === "pin" ? w.setup.usePassphrase : w.setup.usePin}
          disabled={busy}
          onPress={() => {
            setKind(kind === "pin" ? "passphrase" : "pin");
            setFirst("");
            setValue("");
            setProblem(null);
          }}
        />
      </View>
    </Screen>
  );
}
