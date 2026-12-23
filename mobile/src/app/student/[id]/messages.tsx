import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { Bubble } from "~/components/bubble";
import { Screen, TaskBar, Waiting } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { useQuery } from "~/lib/query";

export default function StudentMessages() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const w = useWords();
  const dates = useDates();
  const { data: s, failure, refetch } = useQuery("student", [id]);
  if (!s) return <Waiting failure={failure} gone={s === null} onRetry={() => void refetch()} />;
  const status = (u: (typeof s.updates)[number]) => (u.status === "sent" && u.sentAt ? w.message.sentOn(dates.weekdayTime(u.sentAt)) : u.status === "skipped" ? w.message.skipped : u.status === "approved" ? w.messages.opened : w.message.notYet);
  return (
    <Screen top={<TaskBar />} onRefresh={refetch}>
      <View style={{ paddingHorizontal: 20, gap: 6 }}>
        <T v="title">{w.student.history(w.student.parent(s.form.messageName, s.form.parentName ?? null))}</T>
        <T v="second">{w.student.historyHelp}</T>
      </View>
      {s.updates.map((u) => (
        <View key={u.cycleId} style={{ paddingHorizontal: 20, paddingTop: 20, gap: 8 }}>
          <T v="section">{w.student.weekOf(dates.range(u.startsOn, u.endsOn))}</T>
          {!!u.message && <Bubble message={u.message} language={u.language} />}
          <T v="second">{status(u)}</T>
        </View>
      ))}
    </Screen>
  );
}
