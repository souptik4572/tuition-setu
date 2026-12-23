import { useLocalSearchParams, useRouter } from "expo-router";
import { View } from "react-native";
import { todayIn } from "@/lib/util/dates";
import { Bridge } from "~/components/bridge";
import { Hairline } from "~/components/field";
import { Key } from "~/components/key";
import { Screen, Waiting } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { useQuery } from "~/lib/query";
import { font } from "~/theme";

export default function Done() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const w = useWords();
  const dates = useDates();
  const router = useRouter();
  const { data, failure, refetch } = useQuery("weekDone", [id]);
  if (!data) return <Waiting failure={failure} gone={data === null} onRetry={() => void refetch()} />;
  const lines = [
    [w.done.skipped, data.skipped.length ? w.common.join(data.skipped) : ""],
    [w.done.edited, data.edited ? w.done.editedN(data.edited) : ""],
    [w.done.time, data.minutes ? w.done.minutes(data.minutes) : ""],
    [w.done.next, dates.long(data.nextStartsOn)],
  ].filter(([, value]) => value);
  const total = data.sent + data.skipped.length;
  return (
    <Screen
      dock={
        <>
          <Key size="big" label={w.common.done} onPress={() => router.dismissTo("/")} />
          <Key variant="text" label={w.done.see} onPress={() => router.push(`/week/${id}`)} />
        </>
      }
    >
      <View style={{ paddingHorizontal: 20, paddingTop: 12, gap: 6 }}>
        <T v="second">{dates.long(todayIn("Asia/Kolkata"))}</T>
        <T v="headline">{w.done.title(data.sent)}</T>
      </View>
      <View style={{ marginVertical: 24 }}>
        <Bridge finale complete total={total} done={total} label={w.done.title(data.sent)} />
      </View>
      {lines.map(([label, value]) => (
        <View key={label}>
          <View style={{ paddingHorizontal: 20, paddingVertical: 12, flexDirection: "row", justifyContent: "space-between", gap: 16 }}>
            <T color="softInk">{label}</T>
            <T style={{ fontFamily: font.semi, flexShrink: 1, textAlign: "right" }}>{value}</T>
          </View>
          <Hairline />
        </View>
      ))}
    </Screen>
  );
}
