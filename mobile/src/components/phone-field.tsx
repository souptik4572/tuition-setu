import type { StudentOption } from "@/lib/mobile/contract";
import { normalizePhone } from "@/lib/util/phone";
import { useWords } from "~/i18n";
import { Field } from "./field";
import type { ReactNode } from "react";

/** The parent's number, saying as it's typed what's missing or where messages will go. */
export function PhoneField({ value, onChange, students, studentId, right }: { value: string; onChange: (v: string) => void; students: Pick<StudentOption, "id" | "fullName" | "parentPhone">[]; studentId?: string; right?: ReactNode }) {
  const w = useWords();
  const phone = normalizePhone(value);
  const shared = phone.ok ? students.filter((s) => s.id !== studentId && s.parentPhone === phone.digits).map((s) => s.fullName) : [];
  const help = phone.ok ? [w.form.goesTo(phone.display), shared.length > 0 && w.form.sibling(w.common.join(shared))].filter(Boolean).join(". ") : phone.reason === "too_short" ? w.form.moreDigits(Math.max(1, 10 - phone.digitCount)) : null;
  return <Field label={w.form.phone} right={right} keyboardType="phone-pad" autoComplete="off" value={value} onChangeText={onChange} help={help} checked={phone.ok} error={!phone.ok && phone.reason === "invalid" ? w.form.badPhone : null} />;
}
