import { BalooDa2_600SemiBold } from "@expo-google-fonts/baloo-da-2/600SemiBold";
import { BalooDa2_700Bold } from "@expo-google-fonts/baloo-da-2/700Bold";
import { HindSiliguri_400Regular } from "@expo-google-fonts/hind-siliguri/400Regular";
import { HindSiliguri_500Medium } from "@expo-google-fonts/hind-siliguri/500Medium";
import { HindSiliguri_600SemiBold } from "@expo-google-fonts/hind-siliguri/600SemiBold";
import { HindSiliguri_700Bold } from "@expo-google-fonts/hind-siliguri/700Bold";
import { TiroBangla_400Regular } from "@expo-google-fonts/tiro-bangla/400Regular";
import { TiroDevanagariHindi_400Regular } from "@expo-google-fonts/tiro-devanagari-hindi/400Regular";
import { useFonts } from "expo-font";
import { useLastNotificationResponse } from "expo-notifications";
import { router, Stack, type Href } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { AppState, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ToastHost } from "~/components/toast";
import { UnlockScreen } from "~/components/unlock-screen";
import { loadToken, useNoWorkspace, useSignedIn } from "~/lib/api";
import { setLocked, useLocked } from "~/lib/lock";
import { getPref, loadPrefs, usePref } from "~/lib/prefs";
import { clearCache } from "~/lib/query";
import { cancelReminders } from "~/lib/reminders";
import { forgetBackups } from "~/lib/save-backup";
import { useColors, useIsDark } from "~/theme";

void SplashScreen.preventAutoHideAsync();

/** Long enough to send a message in WhatsApp and come back without being asked again. */
const LOCK_AFTER_MS = 2 * 60_000;

export default function RootLayout() {
  const [loaded, setLoaded] = useState(false);
  const [fonts, fontError] = useFonts({ BalooDa2_600SemiBold, BalooDa2_700Bold, HindSiliguri_400Regular, HindSiliguri_500Medium, HindSiliguri_600SemiBold, HindSiliguri_700Bold, TiroBangla_400Regular, TiroDevanagariHindi_400Regular });
  useEffect(() => {
    forgetBackups();
    void Promise.all([loadPrefs(), loadToken()]).finally(() => {
      setLocked(getPref("appLock"));
      setLoaded(true);
    });
  }, []);
  const ready = loaded && (fonts || fontError !== null);
  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);
  return <SafeAreaProvider>{ready && <App />}</SafeAreaProvider>;
}

function App() {
  const c = useColors();
  const dark = useIsDark();
  const signedIn = useSignedIn();
  const noWorkspace = useNoWorkspace();
  const [appLock] = usePref("appLock");
  const locked = useLocked();
  const left = useRef<number | null>(null);
  const covered = appLock && locked && signedIn;

  useEffect(() => {
    if (!signedIn) {
      clearCache();
      void cancelReminders();
      setLocked(false);
    }
  }, [signedIn]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") left.current = Date.now();
      if (state === "active" && left.current !== null) {
        if (getPref("appLock") && Date.now() - left.current > LOCK_AFTER_MS) setLocked(true);
        left.current = null;
      }
    });
    return () => subscription.remove();
  }, []);

  const tapped = useLastNotificationResponse();
  const opened = useRef<string | null>(null);
  useEffect(() => {
    const url = tapped?.notification.request.content.data?.url;
    const id = tapped?.notification.request.identifier;
    if (typeof url === "string" && signedIn && !covered && id && opened.current !== id) {
      opened.current = id;
      router.push(url as Href);
    }
  }, [tapped, signedIn, covered]);

  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <StatusBar style={dark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.paper } }}>
        <Stack.Protected guard={signedIn && !noWorkspace} redirectTo={signedIn ? "/onboarding" : "/unlock"}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="finish-setup" options={{ gestureEnabled: false }} />
          <Stack.Screen name="capture" />
          <Stack.Screen name="say" />
          <Stack.Screen name="photo" />
          <Stack.Screen name="questions" />
          <Stack.Screen name="add-student" />
          <Stack.Screen name="note/[id]" />
          <Stack.Screen name="question/[id]" />
          <Stack.Screen name="message/[id]" />
          <Stack.Screen name="week/[id]" />
          <Stack.Screen name="done/[id]" />
          <Stack.Screen name="student/[id]/index" />
          <Stack.Screen name="student/[id]/edit" />
          <Stack.Screen name="student/[id]/messages" />
          <Stack.Screen name="settings/index" />
          <Stack.Screen name="settings/[key]" />
          <Stack.Screen name="settings/you" />
          <Stack.Screen name="settings/language" />
          <Stack.Screen name="settings/subjects" />
          <Stack.Screen name="settings/ai" />
          <Stack.Screen name="settings/backup" />
          <Stack.Screen name="settings/delete-all" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && noWorkspace} redirectTo={signedIn ? "/" : "/unlock"}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn} redirectTo="/">
          <Stack.Screen name="unlock" />
          <Stack.Screen name="auth" />
          <Stack.Screen name="setup" />
        </Stack.Protected>
        <Stack.Screen name="connect" />
      </Stack>
      {covered && (
        <View accessibilityViewIsModal style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, backgroundColor: c.paper }}>
          <UnlockScreen onBiometrics={() => setLocked(false)} onUnlocked={() => setLocked(false)} />
        </View>
      )}
      <ToastHost />
    </View>
  );
}
