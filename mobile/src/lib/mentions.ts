import { normalizeName, wholeWord } from "@/lib/util/text";

type Named = { id: string; fullName: string; messageName: string; aliases: string[] };

/** The students a note names so far, by first name, name in messages or nickname. */
export function mentioned(note: string, students: Named[]): Set<string> {
  const text = normalizeName(note);
  return new Set(
    students
      .filter((s) => [s.fullName.trim().split(/\s+/)[0], s.messageName, ...s.aliases].some((n) => normalizeName(n) && wholeWord(normalizeName(n)).test(text)))
      .map((s) => s.id),
  );
}
