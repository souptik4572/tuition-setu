import { Redirect, router } from "expo-router";
import { UnlockScreen } from "~/components/unlock-screen";
import { usePref } from "~/lib/prefs";

export default function Unlock() {
  const [server] = usePref("server");
  if (!server) return <Redirect href="/connect" />;
  return <UnlockScreen onNotSetUp={() => router.replace("/setup")} />;
}
