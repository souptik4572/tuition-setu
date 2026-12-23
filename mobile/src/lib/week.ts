import type { Question, Review, ReviewRow, WeekStatus } from "@/lib/mobile/contract";

export type GroupKey = "check" | "ready" | "toWrite" | "noNotes" | "sent";
const GROUP: Record<WeekStatus, GroupKey> = {
  flagged: "check",
  stale: "check",
  needs_you: "check",
  approved: "check",
  checked: "ready",
  notes: "toWrite",
  writing: "toWrite",
  no_notes: "noNotes",
  sent: "sent",
  skipped: "sent",
};
const ORDER: GroupKey[] = ["check", "ready", "toWrite", "noNotes", "sent"];

export const groups = (rows: ReviewRow[]) => ORDER.map((key) => ({ key, rows: rows.filter((r) => GROUP[r.chip] === key) })).filter((g) => g.rows.length > 0);

export const isDone = (row: ReviewRow) => row.chip === "sent" || row.chip === "skipped";

/** Where "next message" goes: one to read, then one to check, then one with nothing written. Null when everyone is done. */
export const nextRow = (rows: ReviewRow[], current?: string): ReviewRow | null => {
  const left = rows.filter((r) => r.id !== current && !isDone(r));
  return left.find((r) => GROUP[r.chip] === "ready") ?? left.find((r) => GROUP[r.chip] === "check") ?? left[0] ?? null;
};

export type NextStep = { kind: "write"; ids: string[] } | { kind: "read" | "check" | "answer"; row: ReviewRow } | { kind: "skip"; ids: string[] } | { kind: "finish" } | null;

/** The one key at the bottom of Messages: the first that applies. */
export function nextStep({ cycle, rows }: Review): NextStep {
  if (cycle.status === "completed" || !rows.length) return null;
  const write = rows.filter((r) => r.canWrite).map((r) => r.id);
  if (write.length) return { kind: "write", ids: write };
  const row = nextRow(rows);
  if (!row) return { kind: "finish" };
  if (GROUP[row.chip] === "ready") return { kind: "read", row };
  if (row.chip === "needs_you") return { kind: "answer", row };
  if (GROUP[row.chip] === "check") return { kind: "check", row };
  const noNotes = rows.filter((r) => r.chip === "no_notes").map((r) => r.id);
  return noNotes.length ? { kind: "skip", ids: noNotes } : null;
}

/** The question holding this student's message back. */
export const questionFor = (items: Question[], studentId: string) => items.find((q) => q.studentId === studentId && q.type !== "fee_prompt") ?? items.find((q) => q.candidateIds.includes(studentId));

/** Puts the noted score where the wrong number is; null unless there is exactly one of each. */
export function fixedScore(draft: { body: string; guard: { issues: { rule: string; start: number; end: number }[] } | null }, assessments: { scored: number; max: number }[]): { wrong: string; score: string; body: string } | null {
  const issues = draft.guard?.issues.filter((i) => i.rule === "G1" && i.end > i.start) ?? [];
  if (issues.length !== 1 || assessments.length !== 1) return null;
  const [{ start, end }] = issues;
  const score = `${assessments[0].scored}/${assessments[0].max}`;
  return { wrong: draft.body.slice(start, end), score, body: draft.body.slice(0, start) + score + draft.body.slice(end) };
}
