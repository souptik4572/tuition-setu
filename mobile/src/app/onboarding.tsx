import * as Linking from "expo-linking";
import { BadgeCheck, Database, Trash2, Users } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { Field } from "~/components/field";
import { Key } from "~/components/key";
import { MessageStyle, profileOf, STYLE_START } from "~/components/message-style";
import { Screen, TaskBar, Waiting } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { call, setNoWorkspace, signOut } from "~/lib/api";
import { getPref, setPref } from "~/lib/prefs";
import { useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";
import { useColors } from "~/theme";

/** The first two steps in the hosted version (H4, H5), for someone with no workspace yet. Adding students is app/finish-setup.tsx. */
export default function Onboarding() {
  const w = useWords();
  const c = useColors();
  const { act, busy } = useAct();
  const { data: hello, failure, refetch } = useQuery("hello", []);
  const [accepted, setAccepted] = useState(false);
  const [tuition, setTuition] = useState("");
  const [style, setStyle] = useState(STYLE_START);
  const { missing, profile } = profileOf(w, style);
  if (!hello) return <Waiting failure={failure} onRetry={() => void refetch()} />;

  const create = async () => {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!(await act(() => call("createWorkspace", { ...profile, name: tuition.trim() || profile.displayName, timezone, privacyAccepted: true })))) return;
    setPref("finishSetup", true);
    setNoWorkspace(false);
  };
  const step = (n: number) => <T color="softInk">{w.setup.step(n)}</T>;

  if (!accepted)
    return (
      <Screen
        top={<View style={{ minHeight: 48, paddingHorizontal: 20, alignItems: "flex-end", justifyContent: "center" }}>{step(1)}</View>}
        dock={
          <>
            <Key size="big" label={w.onboarding.accept} onPress={() => setAccepted(true)} />
            <Key variant="text" label={w.settings.signOut} onPress={() => void signOut()} />
          </>
        }
      >
        <View style={{ paddingHorizontal: 20, gap: 20 }}>
          <T v="title">{w.onboarding.title}</T>
          {[
            { icon: Database, title: w.onboarding.where, text: w.onboarding.whereHelp },
            { icon: Users, title: w.onboarding.who, text: w.onboarding.whoHelp },
            { icon: BadgeCheck, title: w.onboarding.how, text: w.onboarding.howHelp(hello.cloud ?? "AI") },
            { icon: Trash2, title: w.onboarding.deleting, text: w.onboarding.deletingHelp },
          ].map(({ icon: Icon, title, text }) => (
            <View key={title} style={{ flexDirection: "row", gap: 14 }}>
              <Icon size={24} color={c.ink} style={{ marginTop: 1 }} />
              <View style={{ flex: 1, gap: 2 }}>
                <T v="row">{title}</T>
                <T>{text}</T>
              </View>
            </View>
          ))}
          <Key variant="text" label={w.onboarding.full} onPress={() => void Linking.openURL(`${getPref("server")}/privacy`)} style={{ alignSelf: "flex-start" }} />
        </View>
      </Screen>
    );

  return (
    <Screen top={<TaskBar onBack={() => setAccepted(false)} right={step(2)} />} dock={<Key size="big" label={busy ? w.onboarding.creating : (missing ?? w.setup.continue)} disabled={busy || !!missing} onPress={() => void create()} />}>
      <View style={{ paddingHorizontal: 20, gap: 20 }}>
        <T v="title">{w.setup.soundTitle}</T>
        <MessageStyle value={style} onChange={setStyle} />
        <Field label={w.onboarding.tuition} help={w.onboarding.tuitionHelp} value={tuition} onChangeText={setTuition} maxLength={80} />
      </View>
    </Screen>
  );
}
