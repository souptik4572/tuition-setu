import { AiCheckView } from "~/components/ai-check";
import { Screen, TaskBar, Waiting } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { useQuery } from "~/lib/query";

export default function Ai() {
  const w = useWords();
  const { data: me, failure, refetch } = useQuery("me", []);
  if (!me) return <Waiting failure={failure} onRetry={() => void refetch()} />;
  return (
    <Screen top={<TaskBar />}>
      <T v="title" style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
        {w.ai.title}
      </T>
      <AiCheckView role={me.role} />
    </Screen>
  );
}
