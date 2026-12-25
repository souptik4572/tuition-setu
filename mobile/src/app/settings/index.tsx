import { useRouter } from "expo-router";
import { BookOpen, CalendarDays, ChevronRight, Cpu, Database, IndianRupee, Languages, LogOut, MessageSquareText, Palette, Smile, Trash2, Wifi, type LucideIcon } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { LANGUAGE_LABEL } from "@/lib/schemas/common";
import { GroupHeading, Hairline, SwitchRow, Tile } from "~/components/field";
import { Problem, Screen, TaskBar, Waiting } from "~/components/screen";
import { T } from "~/components/text";
import { toast } from "~/components/toast";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { call, setToken, signOut } from "~/lib/api";
import { canUseBiometrics } from "~/lib/lock";
import { usePref } from "~/lib/prefs";
import { useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";
import { allowReminders } from "~/lib/reminders";
import { stopWriting } from "~/lib/writer";
import { useColors } from "~/theme";

function SettingRow({ icon: Icon, label, value, onPress }: { icon: LucideIcon; label: string; value?: string; onPress?: () => void }) {
  const c = useColors();
  return (
    <>
      <Pressable accessibilityRole={onPress ? "button" : undefined} accessibilityLabel={[label, value].filter(Boolean).join(", ")} disabled={!onPress} onPress={onPress} style={({ pressed }) => ({ minHeight: 54, paddingHorizontal: 20, paddingVertical: 8, flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: pressed ? c.clay : "transparent" })}>
        <Icon size={22} color={c.ink} />
        <T v="value" style={{ maxWidth: "60%" }}>
          {label}
        </T>
        <T color="softInk" style={{ flex: 1, textAlign: "right" }}>
          {value}
        </T>
        {onPress && <ChevronRight size={20} color={c.softInk} />}
      </Pressable>
      <Hairline />
    </>
  );
}

export default function Settings() {
  const w = useWords();
  const c = useColors();
  const dates = useDates();
  const router = useRouter();
  const [locale] = usePref("locale");
  const [theme] = usePref("theme");
  const [server] = usePref("server");
  const [hosted] = usePref("hosted");
  const { act } = useAct();
  const [appLock, setAppLock] = usePref("appLock");
  const [reminders, setReminders] = usePref("reminders");
  const [biometrics, setBiometrics] = useState(false);
  useEffect(() => {
    void canUseBiometrics().then(setBiometrics);
  }, []);
  const { data, failure, refetch } = useQuery("today", []);
  if (!data) return <Waiting failure={failure} onRetry={() => void refetch()} />;
  const { me, ai } = data;
  const owner = me.role === "owner";
  const edit = (key: string) => (owner ? () => router.push({ pathname: "/settings/[key]", params: { key } }) : undefined);

  const signOutAll = async () => {
    if (!(await act(() => call("logoutEverywhere")))) return;
    stopWriting();
    await setToken(null);
    toast(w.settings.signOutAllDone);
  };

  return (
    <Screen top={<TaskBar />} onRefresh={refetch}>
      <T v="title" style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        {w.tabs.settings}
      </T>
      {failure && <Problem failure={failure} onRetry={() => void refetch()} />}
      <Pressable accessibilityRole="button" onPress={() => router.push("/settings/you")} style={{ paddingHorizontal: 20, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 14 }}>
        <Tile name={me.displayName} size={56} tone="tan" />
        <View style={{ flex: 1 }}>
          <T v="row">{me.displayName}</T>
          <T v="second">{w.settings.signsOff(me.signature)}</T>
        </View>
        <ChevronRight size={20} color={c.softInk} />
      </Pressable>

      <GroupHeading title={w.settings.app} />
      <SettingRow icon={Languages} label={w.settings.language} value={LANGUAGE_LABEL[locale]} onPress={() => router.push("/settings/language")} />
      <SettingRow icon={Palette} label={w.settings.appearance} value={w.settings.themes[theme]} onPress={() => router.push({ pathname: "/settings/[key]", params: { key: "theme" } })} />
      <SwitchRow
        label={w.settings.lock}
        help={biometrics ? w.settings.lockHelp : w.settings.lockMissing}
        on={appLock}
        disabled={!biometrics && !appLock}
        onChange={setAppLock}
      />
      <Hairline />
      <SwitchRow
        label={w.settings.reminders}
        help={w.settings.remindersHelp}
        on={reminders}
        onChange={(on) => {
          if (!on) return setReminders(false);
          void allowReminders().then((allowed) => (allowed ? setReminders(true) : toast(w.settings.remindersDenied)));
        }}
      />
      <Hairline />

      <GroupHeading title={w.settings.messages} />
      {!owner && <T v="second" style={{ paddingHorizontal: 20, paddingBottom: 8 }}>{w.settings.ownerOnly}</T>}
      <SettingRow icon={Smile} label={w.settings.tone} value={w.settings.tones[me.tone]} onPress={edit("tone")} />
      <SettingRow icon={CalendarDays} label={w.settings.messageDay} value={w.common.weekdays[me.reportDay]} onPress={edit("reportDay")} />
      <SettingRow icon={IndianRupee} label={w.settings.fees} value={me.includeFeeReminders ? w.settings.feesAsk : w.settings.off} onPress={edit("includeFeeReminders")} />
      <SettingRow icon={MessageSquareText} label={w.settings.parentsRead} value={LANGUAGE_LABEL[me.defaultLanguage]} onPress={edit("defaultLanguage")} />
      <SettingRow icon={BookOpen} label={w.settings.subjects} value={me.subjects.join(", ") || w.settings.noSubjects} onPress={owner ? () => router.push("/settings/subjects") : undefined} />

      <GroupHeading title={w.settings.data} />
      <SettingRow icon={Cpu} label={w.settings.aiRuns} value={!ai.reachable ? w.settings.aiOff : (ai.cloud ?? (ai.loopback ? w.settings.laptop : w.settings.otherComputer))} onPress={() => router.push("/settings/ai")} />
      <SettingRow icon={Wifi} label={w.settings.address} value={server.replace(/^https?:\/\//, "")} onPress={() => router.push("/connect")} />
      {owner && !hosted && <SettingRow icon={Database} label={w.settings.backup} value={me.lastBackupAt ? w.settings.backupLast(dates.dayOf(me.lastBackupAt)) : w.settings.backupNever} onPress={() => router.push("/settings/backup")} />}
      <SettingRow
        icon={LogOut}
        label={w.settings.signOut}
        onPress={() => {
          stopWriting();
          void signOut();
        }}
      />
      {hosted && <SettingRow icon={LogOut} label={w.settings.signOutAll} onPress={() => void signOutAll()} />}
      {owner && <SettingRow icon={Trash2} label={w.settings.deleteAll} onPress={() => router.push("/settings/delete-all")} />}
    </Screen>
  );
}
