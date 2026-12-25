import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import { Screen } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { call, setToken } from "~/lib/api";
import { forgetVerifier, keptVerifier } from "~/lib/sign-in";

/** Where the emailed link opens the app: tuitionsetu://auth?code=… */
export default function Auth() {
  const w = useWords();
  const { code } = useLocalSearchParams<{ code?: string }>();
  useEffect(() => {
    void (async () => {
      const verifier = await keptVerifier();
      const result = code && verifier ? await call("signInWithLink", code, verifier).catch(() => null) : null;
      if (!result?.ok) return router.replace({ pathname: "/unlock", params: { link: "failed" } });
      await forgetVerifier();
      await setToken(result.data.token, result.data.refreshToken);
    })();
  }, [code]);
  return (
    <Screen>
      <View style={{ paddingHorizontal: 20, paddingTop: 28 }}>
        <T v="title">{w.signIn.signingIn}</T>
      </View>
    </Screen>
  );
}
