import * as Linking from "expo-linking";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { normalizeDigits } from "@/lib/util/digits";
import { maskEmail } from "@/lib/util/mask-email";
import { useWords } from "~/i18n";
import { call, hello, Failure, setToken, type FailureKind } from "~/lib/api";
import { getPref } from "~/lib/prefs";
import { forgetVerifier, keepVerifier } from "~/lib/sign-in";
import { useAct } from "~/lib/use-act";
import { AppMark } from "./app-mark";
import { OrangeBand } from "./bubble";
import { Field } from "./field";
import { Key } from "./key";
import { Problem, Screen } from "./screen";
import { T } from "./text";

/** Supabase sends one address at most one email a minute. */
const RESEND_AFTER_S = 60;

/** Signing in to the hosted version by email (H2, H3). The emailed link comes back to app/auth.tsx. */
export function SignIn({ linkFailed }: { linkFailed: boolean }) {
  const w = useWords();
  const { act, busy } = useAct();
  const [failure, setFailure] = useState<FailureKind | null>(null);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(0);

  // Asked again each time, in case the address now leads to a tutor's own laptop.
  const load = () =>
    hello().then(
      () => setFailure(null),
      (error: unknown) => setFailure(error instanceof Failure ? error.kind : "server"),
    );
  useEffect(() => void load(), []);
  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const send = async () => {
    const done = await act(() => call("sendSignInEmail", email));
    if (!done) return;
    await keepVerifier(done.data.verifier);
    setCode("");
    setSent(true);
    setWait(RESEND_AFTER_S);
  };
  const enter = async () => {
    const done = await act(() => call("signInWithCode", email, code));
    if (!done) return;
    await forgetVerifier();
    await setToken(done.data.token, done.data.refreshToken);
  };

  if (!sent)
    return (
      <Screen
        dock={
          <>
            <Key size="big" label={busy ? w.signIn.sending : w.signIn.send} disabled={busy || !email.trim()} onPress={() => void send()} />
            <Key variant="text" label={w.signIn.privacy} onPress={() => void Linking.openURL(`${getPref("server")}/privacy`)} />
          </>
        }
      >
        <View style={{ paddingHorizontal: 20, paddingTop: 28, gap: 16 }}>
          <AppMark />
          <View style={{ gap: 4 }}>
            <T v="headline">{w.signIn.title}</T>
            <T style={{ fontSize: 17, lineHeight: 26 }}>{getPref("noteDraft").trim() ? w.signIn.noteSafe : w.signIn.help}</T>
          </View>
          {linkFailed && (
            <View style={{ marginHorizontal: -20 }}>
              <OrangeBand title={w.signIn.linkFailed} />
            </View>
          )}
          <Field label={w.signIn.email} help={w.signIn.emailHelp} value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" autoCorrect={false} keyboardType="email-address" returnKeyType="send" onSubmitEditing={() => email.trim() && !busy && void send()} />
          <T v="second">{w.signIn.why}</T>
        </View>
        {failure && <Problem failure={failure} onRetry={() => void load()} />}
      </Screen>
    );

  return (
    <Screen dock={<Key size="big" label={busy ? w.signIn.checking : w.setup.continue} disabled={busy || code.length < 6} onPress={() => void enter()} />}>
      <View style={{ paddingHorizontal: 20, paddingTop: 28, gap: 16 }}>
        <AppMark />
        <View style={{ gap: 4 }}>
          <T v="headline">{w.signIn.checkTitle}</T>
          <T style={{ fontSize: 17, lineHeight: 26 }}>{w.signIn.checkHelp(maskEmail(email))}</T>
        </View>
        <Field label={w.signIn.code} help={w.signIn.nothing} value={code} onChangeText={(typed) => setCode(normalizeDigits(typed).replace(/\D/g, "").slice(0, 6))} autoComplete="one-time-code" keyboardType="number-pad" onSubmitEditing={() => code.length === 6 && !busy && void enter()} />
        <View style={{ alignItems: "flex-start" }}>
          <Key variant="text" label={wait > 0 ? w.signIn.resendIn(`${Math.floor(wait / 60)}:${String(wait % 60).padStart(2, "0")}`) : w.signIn.resend} disabled={busy || wait > 0} onPress={() => void send()} />
          <Key variant="text" label={w.signIn.otherEmail} onPress={() => setSent(false)} />
        </View>
      </View>
    </Screen>
  );
}
