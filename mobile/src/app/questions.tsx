import { useRouter } from "expo-router";
import { View } from "react-native";
import { GroupHeading, Row } from "~/components/field";
import { Key } from "~/components/key";
import { QuestionRow } from "~/components/question-row";
import { Problem, Screen, TaskBar, Waiting } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { call } from "~/lib/api";
import { useQuery } from "~/lib/query";
import { useAct } from "~/lib/use-act";

export default function Questions() {
  const w = useWords();
  const router = useRouter();
  const { act, busy } = useAct();
  const { data, failure, refetch } = useQuery("questions", []);
  if (!data) return <Waiting failure={failure} onRetry={() => void refetch()} />;
  return (
    <Screen top={<TaskBar />} onRefresh={refetch}>
      <View style={{ paddingHorizontal: 20, paddingBottom: 12, gap: 6 }}>
        <T v="title">{data.items.length ? w.today.questions(data.items.length) : w.question.none}</T>
        {!data.items.length && <T>{w.question.noneHelp}</T>}
      </View>
      {failure && <Problem failure={failure} onRetry={() => void refetch()} />}
      {data.items.map((q) => (
        <QuestionRow key={q.id} question={q} />
      ))}
      {data.matched.length > 0 && <GroupHeading title={w.question.matched} />}
      {data.matched.map((m) => (
        <Row
          key={m.entryId}
          name={m.studentName}
          second={w.question.matchedAs(m.asWritten)}
          right={<Key size="small" variant="text" label={w.note.fix} a11y={`${w.note.fix}, ${m.studentName}`} disabled={busy} onPress={() => void act(() => call("undoResolve", m.entryId)).then((ok) => ok && router.push({ pathname: "/question/[id]", params: { id: m.entryId, from: "note" } }))} />}
        />
      ))}
    </Screen>
  );
}
