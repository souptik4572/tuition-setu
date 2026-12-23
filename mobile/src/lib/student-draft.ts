import type { StudentInput } from "@/lib/mobile/contract";
import { normalizePhone } from "@/lib/util/phone";

export type Draft = Required<StudentInput>;
type Needed = "fullName" | "classGrade" | "parentPhone" | "messageName";

export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? "";

/** The first thing the form still needs, or null when it can be saved. */
export function missingIn(d: Draft): Needed | null {
  if (!d.fullName.trim()) return "fullName";
  if (!d.messageName.trim()) return "messageName";
  if (!d.classGrade.trim()) return "classGrade";
  return normalizePhone(d.parentPhone).ok ? null : "parentPhone";
}
