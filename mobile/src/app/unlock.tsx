import { Redirect, router, useLocalSearchParams } from "expo-router";
import { SignIn } from "~/components/sign-in";
import { UnlockScreen } from "~/components/unlock-screen";
import { usePref } from "~/lib/prefs";

export default function Unlock() {
  const [server] = usePref("server");
  const [hosted] = usePref("hosted");
  const { link } = useLocalSearchParams<{ link?: string }>();
  if (!server) return <Redirect href="/connect" />;
  if (hosted) return <SignIn linkFailed={link === "failed"} />;
  return <UnlockScreen onNotSetUp={() => router.replace("/setup")} />;
}
