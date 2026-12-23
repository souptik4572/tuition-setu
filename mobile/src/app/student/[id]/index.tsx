import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronRight, MessageCircle, Phone } from "lucide-react-native";
import type { ReactNode } from "react";
import { Linking, Pressable, View } from "react-native";
import { LANGUAGE_LABEL } from "@/lib/schemas/common";
import { formatPhone } from "@/lib/util/phone";
import { Hairline } from "~/components/field";
import { IconKey, Key } from "~/components/key";
import { Marks } from "~/components/marks";
import { Problem, Screen, TaskBar, Waiting } from "~/components/screen";
import { T } from "~/components/text";
import { toast } from "~/components/toast";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { call } from "~/lib/api";
import { useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";
import { useColors } from "~/theme";

export default function Student() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const w = useWords();
  const c = useColors();
  const dates = useDates();
  const router = useRouter();
  const { act, busy } = useAct();
  const { data: me } = useQuery("me", []);
  const { data: s, failure, refetch } = useQuery("student", [id]);
  if (!me || !s) return <Waiting failure={failure} gone={s === null} onRetry={() => void refetch()} />;
  const { form } = s;
  const archived = s.status === "archived";
  const last = s.updates.find((u) => u.status === "sent");
  const line = (label: string, value: string, right?: ReactNode) =>
    !!value && (
      <View>
        <View style={{ paddingHorizontal: 20, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <T v="second">{label}</T>
            <T v="value">{value}</T>
          </View>
          {right}
        </View>
        <Hairline />
      </View>
    );
  const restore = () =>
    void act(() => call("restoreStudent", s.id)).then((ok) => {
      if (ok) toast(w.student.restoredToast(form.messageName));
      void refetch();
    });
  return (
    <Screen
      onRefresh={refetch}
      top={<TaskBar right={me.role !== "assistant" ? <Key variant="text" label={w.student.edit} onPress={() => router.push(`/student/${s.id}/edit`)} /> : undefined} />}
      dock={
        archived ? (
          me.role !== "assistant" && <Key size="big" label={w.student.restore} disabled={busy} onPress={restore} />
        ) : (
          <Key size="big" label={w.student.addNote(form.messageName)} onPress={() => router.push({ pathname: "/capture", params: { about: s.id } })} />
        )
      }
    >
      {failure && <Problem failure={failure} onRetry={() => void refetch()} />}
      <View style={{ paddingHorizontal: 20, paddingBottom: 14 }}>
        <T v="headline">{form.fullName}</T>
        <T>{w.common.classAndBatch(form.classGrade, form.batch ?? null)}</T>
        {archived && !!s.archivedAt && <T v="second">{w.student.archived(dates.dayOf(s.archivedAt))}</T>}
      </View>
      <Marks scores={s.scores} trend={s.trend} />
      <View style={{ height: 16 }} />
      <Hairline />
      {line(
        w.student.parent(form.messageName, form.parentName ?? null),
        formatPhone(form.parentPhone),
        <>
          <IconKey outline icon={Phone} label={w.student.call} onPress={() => void Linking.openURL(`tel:+${form.parentPhone}`).catch(() => undefined)} />
          <IconKey outline icon={MessageCircle} label={w.student.whatsapp} onPress={() => void Linking.openURL(`https://wa.me/${form.parentPhone}`).catch(() => toast(w.message.noWhatsApp))} />
        </>,
      )}
      {s.siblings.length > 0 && (
        <>
          <T v="second" style={{ paddingHorizontal: 20, paddingVertical: 10 }}>
            {w.student.alsoFor(w.common.join(s.siblings))}
          </T>
          <Hairline />
        </>
      )}
      {line(w.student.messagesIn, LANGUAGE_LABEL[form.parentLanguage])}
      {line(w.student.alsoCalled, form.nicknames.join(", "))}
      {line(w.student.subjects, form.subjects.join(", "))}
      {line(w.student.remember, form.standingNotes ?? "")}
      {line(w.student.fees, form.feesPending ? w.student.feesDue : "")}
      <Pressable accessibilityRole="button" disabled={!s.updates.length} onPress={() => router.push(`/student/${s.id}/messages`)}>
        {line(w.student.last, last?.sentAt ? dates.weekdayTime(last.sentAt) : w.student.none, s.updates.length > 0 && <ChevronRight size={20} color={c.softInk} />)}
      </Pressable>
    </Screen>
  );
}
