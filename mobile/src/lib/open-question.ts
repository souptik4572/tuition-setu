import { router } from "expo-router";
import { call } from "./api";
import { questionFor } from "./week";

/** Goes to the question that holds this student's message back, or to the whole list when it isn't clear which. */
export async function openQuestion(studentId: string): Promise<{ ok: true; data: null }> {
  const question = questionFor((await call("questions")).items, studentId);
  router.push(question ? { pathname: "/question/[id]", params: { id: question.id, from: "message" } } : "/questions");
  return { ok: true, data: null };
}
