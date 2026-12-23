import { useLocalSearchParams } from "expo-router";
import { Problem, Screen, TaskBar, Waiting } from "~/components/screen";
import { T } from "~/components/text";
import { WeekList } from "~/components/week-view";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { useQuery } from "~/lib/query";

/** A week that's over, to look back at. */
export default function Week() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const w = useWords();
  const dates = useDates();
  const { data: review, failure, refetch } = useQuery("review", [id, null]);
  if (!review) return <Waiting failure={failure} gone={review === null} onRetry={() => void refetch()} />;
  return (
    <Screen top={<TaskBar />} onRefresh={refetch}>
      {failure && <Problem failure={failure} onRetry={() => void refetch()} />}
      <T v="title" style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        {w.student.weekOf(dates.range(review.cycle.startsOn, review.cycle.endsOn))}
      </T>
      <WeekList review={review} />
    </Screen>
  );
}
