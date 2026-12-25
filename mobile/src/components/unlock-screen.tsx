import { Fingerprint } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import type { Hello } from "@/lib/mobile/contract";
import { useWords } from "~/i18n";
import { call, Failure, hello as askHello, setToken, signOut, type FailureKind } from "~/lib/api";
import { askBiometrics } from "~/lib/lock";
import { usePref } from "~/lib/prefs";
import { AppMark } from "./app-mark";
import { Key } from "./key";
import { Problem, Screen } from "./screen";
import { SecretEntry } from "./secret-entry";
import { Sheet, SheetBody } from "./sheet";
import { T } from "./text";

/** Signing in, and the app lock. With the lock on, a fingerprint opens the session this phone already has. The hosted version has no PIN, so there it's only the lock. */
export function UnlockScreen({ onBiometrics, onUnlocked, onNotSetUp }: { onBiometrics?: () => void; onUnlocked?: () => void; onNotSetUp?: () => void }) {
  const w = useWords();
  const [server] = usePref("server");
  const [hosted] = usePref("hosted");
  const [hello, setHello] = useState<Hello | null>(null);
  const [failure, setFailure] = useState<FailureKind | null>(null);
  const [forgot, setForgot] = useState(false);
  const load = useCallback(async () => {
    try {
      const answer = await askHello();
      setFailure(null);
      if (answer.setUp) setHello(answer);
      else onNotSetUp?.();
    } catch (error) {
      setFailure(error instanceof Failure ? error.kind : "server");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new callback isn't a reason to ask again
  }, [server]);
  useEffect(() => {
    void load();
  }, [load]);
  const biometrics = async () => {
    if (await askBiometrics()) onBiometrics?.();
  };
  useEffect(() => {
    if (onBiometrics) void biometrics();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- asked once, when the lock appears
  }, []);

  return (
    <Screen>
      <View style={{ paddingHorizontal: 20, paddingTop: 28, gap: 4, flex: 1 }}>
        <AppMark />
        <T v="headline" style={{ marginTop: 16 }}>
          {hello?.firstName ? w.unlock.hello(hello.firstName) : "TuitionSetu"}
        </T>
        {hello && !hosted && <T style={{ fontSize: 17, lineHeight: 26 }}>{hello.kind === "pin" ? w.unlock.enter : w.unlock.enterPassphrase}</T>}
        {hello && !hosted && (
          <SecretEntry
            key={hello.lockedForMs}
            kind={hello.kind}
            lockedForMs={hello.lockedForMs}
            label={w.unlock.unlock}
            check={async (secret) => {
              const result = await call("login", secret);
              if (!result.ok) return result;
              await setToken(result.token);
              onUnlocked?.();
              return null;
            }}
          />
        )}
        {onBiometrics && <Key variant="secondary" icon={Fingerprint} label={w.unlock.biometric} onPress={() => void biometrics()} style={{ marginTop: 16 }} />}
        {hosted && <Key variant="text" label={w.signIn.again} onPress={() => void signOut()} style={{ marginTop: 8 }} />}
        {hello && !hosted && <Key variant="text" label={hello.kind === "pin" ? w.unlock.forgot : w.unlock.forgotPassphrase} onPress={() => setForgot(true)} style={{ marginTop: 8 }} />}
      </View>
      {failure && <Problem failure={failure} onRetry={() => void load()} />}
      <Sheet overLock open={forgot} onClose={() => setForgot(false)} title={w.unlock.forgotTitle}>
        <SheetBody>
          <T>{w.unlock.forgotHelp}</T>
          {w.unlock.forgotSteps.map((step, i) => (
            <T key={step}>{`${i + 1}. ${step}`}</T>
          ))}
          <T v="second">{w.unlock.forgotAfter}</T>
          <Key variant="secondary" label={w.common.close} onPress={() => setForgot(false)} />
        </SheetBody>
      </Sheet>
    </Screen>
  );
}
