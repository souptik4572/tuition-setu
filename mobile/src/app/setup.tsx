import { useState } from "react";
import { View } from "react-native";
import { passphraseLength, PASSPHRASE_MIN, validateSecret } from "@/lib/schemas/secret";
import { Bridge } from "~/components/bridge";
import { Field } from "~/components/field";
import { Key } from "~/components/key";
import { MessageStyle, profileOf, STYLE_START } from "~/components/message-style";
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
  const [style, setStyle] = useState(STYLE_START);
  const [kind, setKind] = useState<"pin" | "passphrase">("pin");
  const [first, setFirst] = useState("");
  const [value, setValue] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  const { missing, profile } = profileOf(w, style);

  const finish = async (secret: string) => {
    const done = await act(() => call("setup", profile, { kind, value: secret }));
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
          <MessageStyle value={style} onChange={setStyle} />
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
