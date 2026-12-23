import { useEffect, useState } from "react";
import { View } from "react-native";
import type { LoginFailure } from "@/lib/mobile/contract";
import { useWords } from "~/i18n";
import { Failure } from "~/lib/api";
import { Field } from "./field";
import { Key } from "./key";
import { PinPad } from "./pin-pad";
import { T } from "./text";

const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.ceil(ms / 1000) % 60).padStart(2, "0")}`;

/** The PIN or passphrase, with the tries left and the pause the laptop asks for. `check` returns null when it was right. */
export function SecretEntry({ kind, lockedForMs = 0, label, danger, check }: { kind: "pin" | "passphrase"; lockedForMs?: number; label: string; danger?: boolean; check: (secret: string) => Promise<LoginFailure | null> }) {
  const w = useWords();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [until, setUntil] = useState(() => Date.now() + lockedForMs);
  const [now, setNow] = useState(Date.now);
  const pause = Math.max(0, until - now);
  const paused = pause > 0;
  useEffect(() => {
    if (!paused) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [paused]);

  const submit = async (secret: string) => {
    setBusy(true);
    setMessage(null);
    try {
      const failure = await check(secret);
      if (!failure) return;
      if ("lockedForMs" in failure) {
        setNow(Date.now());
        setUntil(Date.now() + failure.lockedForMs);
      } else setMessage(w.unlock.wrong(failure.triesLeft));
    } catch (error) {
      if (!(error instanceof Failure)) throw error;
      setMessage(error.kind === "unreachable" ? `${w.common.cantReach}. ${w.common.cantReachHelp}` : w.common.serverError);
    } finally {
      setValue("");
      setBusy(false);
    }
  };
  const problem = paused ? w.unlock.paused(clock(pause)) : message;

  return (
    <View style={{ gap: 20 }}>
      <View accessibilityLiveRegion="polite">{!!problem && <T v="label" color="red">{problem}</T>}</View>
      {kind === "pin" ? (
        <PinPad
          value={value}
          disabled={busy || paused}
          onChange={(pin) => {
            setValue(pin);
            if (pin.length === 6) void submit(pin);
          }}
        />
      ) : (
        <>
          <Field label={w.setup.passphrase} secureTextEntry autoCapitalize="none" autoCorrect={false} value={value} onChangeText={setValue} editable={!busy && !paused} onSubmitEditing={() => value && void submit(value)} />
          <Key size="big" variant={danger ? "danger" : "primary"} label={label} disabled={busy || paused || !value} onPress={() => void submit(value)} />
        </>
      )}
    </View>
  );
}
