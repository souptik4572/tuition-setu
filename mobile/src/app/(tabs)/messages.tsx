import { useRouter } from "expo-router";
import { View } from "react-native";
import { todayIn } from "@/lib/util/dates";
import { Key } from "~/components/key";
import { Problem, Screen, TabHeader } from "~/components/screen";
import { T } from "~/components/text";
import { WeekDock, WeekList } from "~/components/week-view";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { useQuery } from "~/lib/query";
import { isDone } from "~/lib/week";
import { useWriter } from "~/lib/writer";

export default function Messages() {
  const w = useWords();
  const dates = useDates();
  const router = useRouter();
  const writer = useWriter();
  const { data: me } = useQuery("me", []);
  const { data: review, failure, refetch } = useQuery("review", [null, null], writer.finished);
  const problem = failure && <Problem failure={failure} onRetry={() => void refetch()} />;
  if (!me || review === undefined) return <Screen tab>{problem}</Screen>;
  const line = dates.long(todayIn(me.timezone));
  if (!review?.rows.length)
    return (
      <Screen tab onRefresh={refetch} top={<TabHeader line={line} headline={w.messages.empty} name={me.displayName} />}>
        {problem}
        <View style={{ padding: 20, gap: 20 }}>
          <T style={{ fontSize: 17, lineHeight: 26 }}>{w.messages.emptyHelp}</T>
          <Key size="big" label={w.today.typeNote} onPress={() => router.push("/capture")} />
        </View>
      </Screen>
    );
  const left = review.rows.filter((r) => !isDone(r)).length;
  return (
    <Screen tab onRefresh={refetch} top={<TabHeader line={line} headline={left ? w.messages.toGo(left) : w.messages.finished} name={me.displayName} />} dock={<WeekDock review={review} me={me} refetch={refetch} />}>
      {problem}
      <WeekList review={review} />
    </Screen>
  );
}
