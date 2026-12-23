import type { ExtractedEntry } from "@/lib/mobile/contract";
import type { Words } from "~/i18n/en";

/** What was understood from one line, a fact each: "Chapter 5 test, 14/20". */
export function noteFacts(w: Words, p: ExtractedEntry): string[] {
  // Small models sometimes write "unknown" where they mean nothing.
  const known = (f: string | null) => !!f && f.toLowerCase() !== "unknown";
  const said = [...p.topics, ...p.strengths, ...p.concerns].filter(known);
  const facts = [
    ...p.assessments.filter((a) => a.scored !== null).map((a) => `${a.label}, ${a.scored}${a.max === null ? ` (${w.note.outOf})` : `/${a.max}`}`),
    p.attendance === "absent" ? w.note.absent : p.attendance === "late" ? w.note.late : "",
    p.homework.status === "missed" ? w.note.missedHomework(p.homework.missed_count) : p.homework.status === "partial" ? w.note.homeworkPartial : p.homework.status === "done" ? w.note.homeworkDone : "",
    said.join(", "),
    known(p.remarks) ? p.remarks! : "",
    p.fee_mentioned ? w.note.fees : "",
  ].filter(Boolean);
  return facts.map((f) => f.charAt(0).toUpperCase() + f.slice(1));
}
