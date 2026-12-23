import { useRouter } from "expo-router";
import type { Question } from "@/lib/mobile/contract";
import { useWords } from "~/i18n";
import type { Words } from "~/i18n/en";
import { Row } from "./field";

export function questionTitle(w: Words, q: Question): string {
  const scored = String(q.score?.scored ?? "?");
  switch (q.type) {
    case "unmatched_name":
      return w.question.who(q.name);
    case "missing_total":
      return w.question.missingTotal(q.name, scored);
    case "impossible_score":
      return w.question.impossible(q.name, scored, String(q.score?.max ?? "?"));
    case "unattributed":
      return w.question.unattributed;
    case "fee_prompt":
      return w.question.fee(q.name);
    case "unsupported_entry":
      return w.question.unsupported;
    case "failed_note":
      return w.question.failedNote;
  }
}

function hint(w: Words, q: Question): string | null {
  if (q.type === "missing_total") return w.question.hintTotal;
  if (q.type === "impossible_score") return w.question.hintImpossible;
  if (q.type === "fee_prompt") return w.question.hintFee;
  if (q.type === "failed_note") return w.question.hintFailed;
  return q.quote && w.question.hintWrote(q.quote);
}

export function QuestionRow({ question, last }: { question: Question; last?: boolean }) {
  const w = useWords();
  const router = useRouter();
  return <Row tile={false} name={questionTitle(w, question)} second={hint(w, question)} last={last} onPress={() => router.push(question.type === "failed_note" ? `/note/${question.id}` : `/question/${question.id}`)} />;
}
