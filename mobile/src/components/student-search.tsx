import { useState } from "react";
import { View } from "react-native";
import type { StudentOption } from "@/lib/mobile/contract";
import { normalizeName } from "@/lib/util/text";
import { useWords } from "~/i18n";
import { Field, RadioRow } from "./field";
import { T } from "./text";

export const matches = (s: Pick<StudentOption, "fullName" | "messageName" | "aliases">, search: string) => {
  const q = normalizeName(search);
  return !q || [s.fullName, s.messageName, ...s.aliases].some((n) => normalizeName(n).includes(q));
};

export function StudentSearch({ students, chosen, onChoose }: { students: StudentOption[]; chosen: string | null; onChoose: (id: string) => void }) {
  const w = useWords();
  const [search, setSearch] = useState("");
  const found = students.filter((s) => matches(s, search));
  return (
    <View>
      <View style={{ paddingHorizontal: 20, paddingBottom: 10 }}>
        <Field placeholder={w.question.search} value={search} onChangeText={setSearch} autoCorrect={false} />
      </View>
      {found.map((s) => (
        <RadioRow key={s.id} label={s.fullName} second={w.common.classAndBatch(s.classGrade, s.batch)} chosen={chosen === s.id} onPress={() => onChoose(s.id)} />
      ))}
      {!found.length && <T style={{ paddingHorizontal: 20 }}>{w.question.noMatch}</T>}
    </View>
  );
}
